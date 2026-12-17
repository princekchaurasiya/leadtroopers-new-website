<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

lt_cors();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
// Support both /api/... and direct /... when rewrite lands here
if (str_starts_with($path, '/api')) {
    $path = substr($path, 4) ?: '/';
}
$path = '/' . trim($path, '/');
if ($path === '//') {
    $path = '/';
}
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    if ($method === 'GET' && ($path === '/' || $path === '')) {
        lt_json(200, [
            'ok' => true,
            'service' => 'Lead Troopers shared-hosting API',
            'php' => PHP_VERSION,
        ]);
    }

    // Only leads / newsletter / admin-leads need MySQL. Blog + case studies are JSON files.
    $needsDb = (bool) preg_match('#^/(leads|newsletter|admin/leads)(/|$)#', $path);
    if ($needsDb) {
        try {
            lt_ensure_tables();
        } catch (Throwable $e) {
            lt_error(500, 'Database not configured. Create MySQL DB and copy api/config.local.php.');
        }
    }

    // ---- Public: leads ----
    if ($method === 'POST' && $path === '/leads') {
        handle_create_lead();
    }

    // ---- Public: newsletter ----
    if ($method === 'POST' && $path === '/newsletter/subscribe') {
        handle_newsletter();
    }

    // ---- Public: case studies (JSON files) ----
    if ($method === 'GET' && $path === '/case-studies') {
        $rows = lt_load_json('case_studies.json');
        lt_json(200, array_values($rows));
    }
    if ($method === 'GET' && preg_match('#^/case-studies/([^/]+)$#', $path, $m)) {
        foreach (lt_load_json('case_studies.json') as $row) {
            if (($row['slug'] ?? '') === rawurldecode($m[1])) {
                lt_json(200, $row);
            }
        }
        lt_error(404, 'Case study not found');
    }

    // ---- Public: blog ----
    if ($method === 'GET' && $path === '/blog/categories') {
        $cats = [];
        foreach (normalize_posts() as $p) {
            if (!empty($p['category'])) {
                $cats[$p['category']] = true;
            }
        }
        lt_json(200, array_values(array_keys($cats)));
    }
    if ($method === 'GET' && $path === '/blog/posts') {
        $q = strtolower(trim((string) ($_GET['q'] ?? '')));
        $cat = trim((string) ($_GET['category'] ?? ''));
        $out = [];
        foreach (normalize_posts() as $p) {
            if (!$p['published']) {
                continue;
            }
            if ($cat !== '' && ($p['category'] ?? '') !== $cat) {
                continue;
            }
            if ($q !== '') {
                $hay = strtolower(($p['title'] ?? '') . ' ' . ($p['excerpt'] ?? '') . ' ' . ($p['category'] ?? ''));
                if (!str_contains($hay, $q)) {
                    continue;
                }
            }
            $list = $p;
            unset($list['body_md']);
            $out[] = $list;
        }
        lt_json(200, $out);
    }
    if ($method === 'GET' && preg_match('#^/blog/posts/([^/]+)$#', $path, $m)) {
        $slug = rawurldecode($m[1]);
        $all = normalize_posts();
        $found = null;
        foreach ($all as $p) {
            if (($p['slug'] ?? '') === $slug && $p['published']) {
                $found = $p;
                break;
            }
        }
        if (!$found) {
            lt_error(404, 'Post not found');
        }
        $related = [];
        foreach ($all as $p) {
            if (!$p['published'] || ($p['slug'] ?? '') === $slug) {
                continue;
            }
            if (($p['category'] ?? '') === ($found['category'] ?? '')) {
                $item = $p;
                unset($item['body_md']);
                $related[] = $item;
            }
            if (count($related) >= 3) {
                break;
            }
        }
        lt_json(200, ['post' => $found, 'related' => $related]);
    }

    // ---- Admin auth ----
    if ($method === 'POST' && $path === '/admin/login') {
        handle_admin_login();
    }
    if ($method === 'GET' && $path === '/admin/me') {
        $admin = lt_require_admin();
        lt_json(200, ['email' => $admin['email'] ?? '']);
    }

    // ---- Admin leads ----
    if ($method === 'GET' && $path === '/admin/leads') {
        lt_require_admin();
        $q = strtolower(trim((string) ($_GET['q'] ?? '')));
        $stmt = lt_db()->query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 500');
        $rows = $stmt->fetchAll();
        if ($q !== '') {
            $rows = array_values(array_filter($rows, static function ($r) use ($q) {
                $hay = strtolower(($r['name'] ?? '') . ' ' . ($r['email'] ?? '') . ' ' . ($r['company'] ?? '') . ' ' . ($r['service'] ?? ''));
                return str_contains($hay, $q);
            }));
        }
        lt_json(200, $rows);
    }
    if ($method === 'GET' && $path === '/admin/leads/stats') {
        lt_require_admin();
        $total = (int) lt_db()->query('SELECT COUNT(*) FROM leads')->fetchColumn();
        $byService = [];
        foreach (lt_db()->query('SELECT service, COUNT(*) AS c FROM leads GROUP BY service') as $row) {
            $key = $row['service'] !== null && $row['service'] !== '' ? $row['service'] : 'unspecified';
            $byService[$key] = (int) $row['c'];
        }
        lt_json(200, ['total' => $total, 'by_service' => $byService]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/leads/([^/]+)$#', $path, $m)) {
        lt_require_admin();
        $stmt = lt_db()->prepare('DELETE FROM leads WHERE id = ?');
        $stmt->execute([rawurldecode($m[1])]);
        if ($stmt->rowCount() < 1) {
            lt_error(404, 'Lead not found');
        }
        lt_json(200, ['ok' => true]);
    }

    // ---- Admin blog (file-backed for shared hosting) ----
    if ($method === 'GET' && $path === '/admin/blog/posts') {
        lt_require_admin();
        lt_json(200, normalize_posts());
    }
    if ($method === 'POST' && $path === '/admin/blog/posts') {
        lt_require_admin();
        handle_save_post(null);
    }
    if ($method === 'PUT' && preg_match('#^/admin/blog/posts/([^/]+)$#', $path, $m)) {
        lt_require_admin();
        handle_save_post(rawurldecode($m[1]));
    }
    if ($method === 'DELETE' && preg_match('#^/admin/blog/posts/([^/]+)$#', $path, $m)) {
        lt_require_admin();
        $posts = normalize_posts();
        $id = rawurldecode($m[1]);
        $next = array_values(array_filter($posts, static fn ($p) => ($p['id'] ?? '') !== $id));
        if (count($next) === count($posts)) {
            lt_error(404, 'Post not found');
        }
        save_posts($next);
        lt_json(200, ['ok' => true]);
    }

    // ---- Admin case studies (file-backed) ----
    if ($method === 'GET' && $path === '/admin/case-studies') {
        lt_require_admin();
        lt_json(200, lt_load_json('case_studies.json'));
    }
    if ($method === 'POST' && $path === '/admin/case-studies') {
        lt_require_admin();
        handle_save_case(null);
    }
    if ($method === 'PUT' && preg_match('#^/admin/case-studies/([^/]+)$#', $path, $m)) {
        lt_require_admin();
        handle_save_case(rawurldecode($m[1]));
    }
    if ($method === 'DELETE' && preg_match('#^/admin/case-studies/([^/]+)$#', $path, $m)) {
        lt_require_admin();
        $slug = rawurldecode($m[1]);
        $rows = lt_load_json('case_studies.json');
        $next = array_values(array_filter($rows, static fn ($r) => ($r['slug'] ?? '') !== $slug));
        if (count($next) === count($rows)) {
            lt_error(404, 'Case study not found');
        }
        file_put_contents(__DIR__ . '/data/case_studies.json', json_encode($next, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        lt_json(200, ['ok' => true]);
    }

    // Soft stubs for SEO assets that FastAPI used to generate
    if ($method === 'GET' && ($path === '/sitemap.xml' || $path === '/rss.xml')) {
        lt_error(404, 'SEO feeds are served by the static frontend / CDN on shared hosting.');
    }

    lt_error(404, 'Not found');
} catch (Throwable $e) {
    error_log('leadtroopers api: ' . $e->getMessage());
    lt_error(500, 'Something went wrong. Please try again.');
}

function normalize_posts(): array
{
    $posts = lt_load_json('blog_posts.json');
    $out = [];
    foreach ($posts as $i => $p) {
        if (!is_array($p)) {
            continue;
        }
        $title = (string) ($p['title'] ?? 'Untitled');
        $body = (string) ($p['body_md'] ?? '');
        $slug = (string) ($p['slug'] ?? lt_slugify($title));
        $out[] = [
            'id' => (string) ($p['id'] ?? ('seed-' . ($i + 1))),
            'slug' => $slug,
            'title' => $title,
            'excerpt' => (string) ($p['excerpt'] ?? ''),
            'body_md' => $body,
            'category' => (string) ($p['category'] ?? 'General'),
            'tags' => array_values($p['tags'] ?? []),
            'author' => (string) ($p['author'] ?? 'Lead Troopers'),
            'cover_image' => (string) ($p['cover_image'] ?? ''),
            'published' => array_key_exists('published', $p) ? (bool) $p['published'] : true,
            'reading_time_min' => (int) ($p['reading_time_min'] ?? lt_reading_time($body)),
            'created_at' => (string) ($p['created_at'] ?? lt_now()),
            'updated_at' => (string) ($p['updated_at'] ?? lt_now()),
        ];
    }
    return $out;
}

function save_posts(array $posts): void
{
    $path = __DIR__ . '/data/blog_posts.json';
    file_put_contents($path, json_encode(array_values($posts), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}

function handle_create_lead(): void
{
    lt_rate_limit('lead');
    $body = lt_body();

    // Honeypot
    if (lt_str($body, 'website') !== '') {
        lt_json(200, [
            'id' => lt_uuid(),
            'name' => lt_str($body, 'name'),
            'email' => lt_str($body, 'email'),
            'phone' => lt_str($body, 'phone'),
            'source' => 'honeypot-dropped',
            'status' => 'dropped',
            'created_at' => lt_now(),
        ]);
    }

    $name = lt_str($body, 'name');
    $email = lt_str($body, 'email');
    $phone = lt_str($body, 'phone');
    if ($name === '' || $email === '' || $phone === '') {
        lt_error(422, 'Name, email and phone are required');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        lt_error(422, 'Enter a valid email');
    }

    $lead = [
        'id' => lt_uuid(),
        'name' => mb_substr($name, 0, 120),
        'email' => mb_substr($email, 0, 190),
        'phone' => mb_substr($phone, 0, 32),
        'company' => mb_substr(lt_str($body, 'company'), 0, 120),
        'budget' => mb_substr(lt_str($body, 'budget'), 0, 64),
        'service' => mb_substr(lt_str($body, 'service'), 0, 64),
        'message' => mb_substr(lt_str($body, 'message'), 0, 2000),
        'source' => mb_substr(lt_str($body, 'source', 'contact-form') ?: 'contact-form', 0, 64),
        'status' => 'new',
        'created_at' => lt_now(),
    ];

    $stmt = lt_db()->prepare(
        'INSERT INTO leads (id, name, email, phone, company, budget, service, message, source, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $lead['id'], $lead['name'], $lead['email'], $lead['phone'], $lead['company'],
        $lead['budget'], $lead['service'], $lead['message'], $lead['source'], $lead['status'], $lead['created_at'],
    ]);

    $c = lt_config();
    $notify = (string) ($c['notify_to'] ?? '');
    if ($notify !== '') {
        $html = '<h2>New Lead</h2><pre>' . htmlspecialchars(json_encode($lead, JSON_PRETTY_PRINT), ENT_QUOTES, 'UTF-8') . '</pre>';
        lt_send_mail($notify, 'New Lead — ' . $lead['name'], $html);
        lt_send_mail($lead['email'], 'Mission Received — Lead Troopers', '<p>Hi ' . htmlspecialchars($lead['name'], ENT_QUOTES, 'UTF-8') . ',</p><p>Thanks for reaching out. We will contact you within 24 hours.</p>');
    }

    lt_json(200, $lead);
}

function handle_newsletter(): void
{
    lt_rate_limit('news');
    $body = lt_body();
    if (lt_str($body, 'website') !== '') {
        lt_json(200, ['status' => 'ok', 'subscribed' => true, 'already_subscribed' => false]);
    }
    $email = strtolower(lt_str($body, 'email'));
    $source = lt_str($body, 'source', 'footer') ?: 'footer';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        lt_error(422, 'Enter a valid email');
    }

    $check = lt_db()->prepare('SELECT id FROM newsletter WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) {
        lt_json(200, ['status' => 'ok', 'subscribed' => true, 'already_subscribed' => true]);
    }

    $id = lt_uuid();
    $stmt = lt_db()->prepare('INSERT INTO newsletter (id, email, source, created_at) VALUES (?, ?, ?, ?)');
    $stmt->execute([$id, $email, mb_substr($source, 0, 64), lt_now()]);
    lt_send_mail($email, "You're enlisted — Lead Troopers Field Notes", '<p>Thanks for subscribing to Lead Troopers Field Notes.</p>');
    lt_json(200, ['status' => 'ok', 'subscribed' => true, 'already_subscribed' => false]);
}

function handle_admin_login(): void
{
    $body = lt_body();
    $email = strtolower(lt_str($body, 'email'));
    $password = (string) ($body['password'] ?? '');
    $c = lt_config();
    $expectedEmail = strtolower((string) ($c['admin_email'] ?? ''));
    $hash = (string) ($c['admin_password_hash'] ?? '');

    if ($email === '' || $password === '' || $email !== $expectedEmail || $hash === '' || !password_verify($password, $hash)) {
        lt_error(401, 'Invalid credentials');
    }

    $ttl = (int) ($c['jwt_ttl_hours'] ?? 24);
    $token = lt_jwt_encode([
        'role' => 'admin',
        'email' => $email,
        'exp' => time() + ($ttl * 3600),
    ]);
    lt_json(200, [
        'access_token' => $token,
        'token_type' => 'bearer',
        'email' => $email,
    ]);
}

function handle_save_post(?string $id): void
{
    $body = lt_body();
    $posts = normalize_posts();
    $now = lt_now();
    $title = lt_str($body, 'title');
    if ($title === '') {
        lt_error(422, 'Title is required');
    }
    $payload = [
        'id' => $id ?: lt_uuid(),
        'slug' => lt_str($body, 'slug') ?: lt_slugify($title),
        'title' => $title,
        'excerpt' => lt_str($body, 'excerpt'),
        'body_md' => (string) ($body['body_md'] ?? ''),
        'category' => lt_str($body, 'category', 'General') ?: 'General',
        'tags' => array_values($body['tags'] ?? []),
        'author' => lt_str($body, 'author', 'Lead Troopers') ?: 'Lead Troopers',
        'cover_image' => lt_str($body, 'cover_image'),
        'published' => array_key_exists('published', $body) ? (bool) $body['published'] : true,
        'reading_time_min' => lt_reading_time((string) ($body['body_md'] ?? '')),
        'created_at' => $now,
        'updated_at' => $now,
    ];

    if ($id === null) {
        // unique slug
        $base = $payload['slug'];
        $n = 2;
        $slugs = array_column($posts, 'slug');
        while (in_array($payload['slug'], $slugs, true)) {
            $payload['slug'] = $base . '-' . $n;
            $n++;
        }
        $posts[] = $payload;
        save_posts($posts);
        lt_json(200, $payload);
    }

    $found = false;
    foreach ($posts as $i => $p) {
        if (($p['id'] ?? '') === $id) {
            $payload['created_at'] = $p['created_at'] ?? $now;
            $posts[$i] = $payload;
            $found = true;
            break;
        }
    }
    if (!$found) {
        lt_error(404, 'Post not found');
    }
    save_posts($posts);
    lt_json(200, $payload);
}

function handle_save_case(?string $slug): void
{
    $body = lt_body();
    $rows = lt_load_json('case_studies.json');
    $newSlug = lt_str($body, 'slug') ?: ($slug ?: lt_slugify(lt_str($body, 'client', 'case')));
    $payload = $body;
    $payload['slug'] = $newSlug;

    if ($slug === null) {
        foreach ($rows as $r) {
            if (($r['slug'] ?? '') === $newSlug) {
                lt_error(409, 'Slug already exists');
            }
        }
        $rows[] = $payload;
    } else {
        $found = false;
        foreach ($rows as $i => $r) {
            if (($r['slug'] ?? '') === $slug) {
                $rows[$i] = $payload;
                $found = true;
                break;
            }
        }
        if (!$found) {
            lt_error(404, 'Case study not found');
        }
    }

    file_put_contents(
        __DIR__ . '/data/case_studies.json',
        json_encode(array_values($rows), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
    );
    lt_json(200, $payload);
}
