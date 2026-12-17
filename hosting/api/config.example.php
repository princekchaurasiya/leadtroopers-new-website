<?php

declare(strict_types=1);

/**
 * Copy to config.local.php on the server (same folder) and fill values.
 * Prefer keeping secrets outside the web root when possible.
 */
return [
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'leadtroopers',
    'db_user' => 'CHANGE_ME',
    'db_pass' => 'CHANGE_ME',

    'admin_email' => 'admin@leadtroopers.com',
    // Generate with: php -r "echo password_hash('YourPassword', PASSWORD_DEFAULT), PHP_EOL;"
    'admin_password_hash' => '',

    'jwt_secret' => 'change-me-to-a-long-random-string',
    'jwt_ttl_hours' => 24,

    'notify_to' => 'admin@leadtroopers.com',
    'mail_from' => 'Lead Troopers <noreply@leadtroopers.live>',
    'site_url' => 'https://leadtroopers.live',

    // Rate limit: max submissions per IP per window
    'rate_limit_max' => 5,
    'rate_limit_window_seconds' => 600,
];
