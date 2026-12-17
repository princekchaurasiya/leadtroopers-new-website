<?php

declare(strict_types=1);

function lt_config(): array
{
    static $config;
    if ($config !== null) {
        return $config;
    }
    $local = __DIR__ . '/config.local.php';
    $example = __DIR__ . '/config.example.php';
    $config = is_file($local) ? require $local : require $example;
    return $config;
}

function lt_db(): PDO
{
    static $pdo;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = lt_config();
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        $c['db_host'],
        (int) $c['db_port'],
        $c['db_name']
    );
    $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function lt_json(int $status, $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function lt_error(int $status, string $detail): void
{
    lt_json($status, ['detail' => $detail]);
}

function lt_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        lt_error(422, 'Invalid JSON body');
    }
    return $data;
}

function lt_str(array $body, string $key, string $default = ''): string
{
    $v = $body[$key] ?? $default;
    return is_string($v) ? trim($v) : $default;
}

function lt_client_ip(): string
{
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if (is_string($xff) && $xff !== '') {
        $parts = explode(',', $xff);
        return substr(trim($parts[0]), 0, 64);
    }
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 64);
}

function lt_now(): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s\Z');
}

function lt_uuid(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function lt_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $site = rtrim((string) (lt_config()['site_url'] ?? ''), '/');
    if ($origin !== '' && ($origin === $site || str_ends_with(parse_url($origin, PHP_URL_HOST) ?: '', 'leadtroopers.live'))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Forwarded-For');
}

function lt_b64url(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function lt_b64url_decode(string $data): string
{
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return (string) base64_decode(strtr($data, '-_', '+/'), true);
}

function lt_jwt_encode(array $payload): string
{
    $c = lt_config();
    $header = ['typ' => 'JWT', 'alg' => 'HS256'];
    $segments = [
        lt_b64url(json_encode($header)),
        lt_b64url(json_encode($payload)),
    ];
    $signing = implode('.', $segments);
    $sig = hash_hmac('sha256', $signing, (string) $c['jwt_secret'], true);
    return $signing . '.' . lt_b64url($sig);
}

function lt_jwt_decode(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$h, $p, $s] = $parts;
    $expected = lt_b64url(hash_hmac('sha256', $h . '.' . $p, (string) lt_config()['jwt_secret'], true));
    if (!hash_equals($expected, $s)) {
        return null;
    }
    $payload = json_decode(lt_b64url_decode($p), true);
    if (!is_array($payload)) {
        return null;
    }
    if (($payload['exp'] ?? 0) < time()) {
        return null;
    }
    return $payload;
}

function lt_bearer_token(): ?string
{
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(\S+)/i', $hdr, $m)) {
        return $m[1];
    }
    return null;
}

function lt_require_admin(): array
{
    $token = lt_bearer_token();
    if (!$token) {
        lt_error(401, 'Not authenticated');
    }
    $payload = lt_jwt_decode($token);
    if (!$payload || ($payload['role'] ?? '') !== 'admin') {
        lt_error(401, 'Not authenticated');
    }
    return $payload;
}

function lt_rate_limit(string $bucket): void
{
    $c = lt_config();
    $max = (int) ($c['rate_limit_max'] ?? 5);
    $window = (int) ($c['rate_limit_window_seconds'] ?? 600);
    $ip = lt_client_ip();
    $key = $bucket . ':' . $ip;
    $now = time();

    $pdo = lt_db();
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS rate_limits (
            rate_key VARCHAR(190) PRIMARY KEY,
            hits INT NOT NULL,
            window_start INT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );

    $stmt = $pdo->prepare('SELECT hits, window_start FROM rate_limits WHERE rate_key = ?');
    $stmt->execute([$key]);
    $row = $stmt->fetch();

    if (!$row || ($now - (int) $row['window_start']) > $window) {
        $upsert = $pdo->prepare(
            'INSERT INTO rate_limits (rate_key, hits, window_start) VALUES (?, 1, ?)
             ON DUPLICATE KEY UPDATE hits = 1, window_start = VALUES(window_start)'
        );
        $upsert->execute([$key, $now]);
        return;
    }

    $hits = (int) $row['hits'];
    if ($hits >= $max) {
        lt_error(429, 'Too many requests. Please try again later.');
    }

    $upd = $pdo->prepare('UPDATE rate_limits SET hits = hits + 1 WHERE rate_key = ?');
    $upd->execute([$key]);
}

function lt_ensure_tables(): void
{
    $pdo = lt_db();
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS leads (
            id CHAR(36) PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL,
            phone VARCHAR(32) NOT NULL,
            company VARCHAR(120) NULL,
            budget VARCHAR(64) NULL,
            service VARCHAR(64) NULL,
            message TEXT NULL,
            source VARCHAR(64) NOT NULL DEFAULT "contact-form",
            status VARCHAR(32) NOT NULL DEFAULT "new",
            created_at VARCHAR(40) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS newsletter (
            id CHAR(36) PRIMARY KEY,
            email VARCHAR(190) NOT NULL UNIQUE,
            source VARCHAR(64) NOT NULL DEFAULT "footer",
            created_at VARCHAR(40) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );
}

function lt_load_json(string $file): array
{
    $path = __DIR__ . '/data/' . $file;
    if (!is_file($path)) {
        return [];
    }
    $data = json_decode((string) file_get_contents($path), true);
    return is_array($data) ? $data : [];
}

function lt_slugify(string $title): string
{
    $slug = strtolower(trim($title));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?: 'post';
    return trim($slug, '-') ?: 'post';
}

function lt_reading_time(string $md): int
{
    $words = str_word_count(strip_tags($md));
    return max(1, (int) ceil($words / 200));
}

function lt_send_mail(string $to, string $subject, string $html): void
{
    $c = lt_config();
    $from = (string) ($c['mail_from'] ?? 'noreply@leadtroopers.live');
    $headers = [
        'MIME-Version: 1.0',
        'Content-type: text/html; charset=utf-8',
        'From: ' . $from,
    ];
    @mail($to, $subject, $html, implode("\r\n", $headers));
}
