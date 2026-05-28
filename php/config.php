<?php
header('Content-Type: text/html; charset=utf-8');

define('APP_NAME', 'MAr');
define('BASE_PATH', dirname(__DIR__));

// === CREDENCIALES DE ACCESO ===
define('LOGIN_EMAIL', 'mivida2002@EM.com');
define('LOGIN_PASSWORD_HASH', '$2y$10$bcHUA8lnrnf57l9fstzeMuY0IoHTezF.znWAB3Mya0TDOckG79kvC');

// === SEGURIDAD DE SESIÓN ===
define('SESSION_TIMEOUT', 1800);         // 30 min
define('BRUTE_FORCE_MAX_ATTEMPTS', 5);   // intentos máx
define('BRUTE_FORCE_LOCKOUT', 15);       // minutos de bloqueo

// === FUNCIONES EXISTENTES ===

function sanitize_input($input) {
    if (is_array($input)) {
        return array_map('sanitize_input', $input);
    }
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

function validate_date($date) {
    $d = DateTime::createFromFormat('Y-m-d', $date);
    return $d && $d->format('Y-m-d') === $date;
}

function is_unlocked($date_string) {
    $unlock_date = new DateTime($date_string);
    $now = new DateTime();
    return $now >= $unlock_date;
}
