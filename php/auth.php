<?php
require_once __DIR__ . '/config.php';

function init_session() {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'domain' => '',
            'secure' => isset($_SERVER['HTTPS']),
            'httponly' => true,
            'samesite' => 'Strict'
        ]);
        session_start();
    }

    if (!isset($_SESSION['_started'])) {
        session_regenerate_id(true);
        $_SESSION['_started'] = time();
        $_SESSION['_ip'] = $_SERVER['REMOTE_ADDR'] ?? '';
        $_SESSION['_ua'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
    }

    if (isset($_SESSION['_last_activity']) && (time() - $_SESSION['_last_activity'] > SESSION_TIMEOUT)) {
        session_unset();
        session_destroy();
        session_start();
        session_regenerate_id(true);
    }
    $_SESSION['_last_activity'] = time();

    if ($_SESSION['_ip'] !== ($_SERVER['REMOTE_ADDR'] ?? '')) {
        session_unset();
        session_destroy();
    }
}

function is_logged_in(): bool {
    return isset($_SESSION['_authenticated']) && $_SESSION['_authenticated'] === true;
}

function require_login(): void {
    init_session();
    if (!is_logged_in()) {
        $_SESSION['_redirect_after'] = $_SERVER['REQUEST_URI'] ?? '/';
        header('Location: /login.php');
        exit;
    }
}

function validate_login(string $email, string $password): array {
    $errors = [];

    if (empty($email)) {
        $errors[] = 'El correo electrónico es obligatorio.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'El formato del correo no es válido.';
    }

    if (empty($password)) {
        $errors[] = 'La contraseña es obligatoria.';
    }

    if (!empty($errors)) {
        return ['success' => false, 'errors' => $errors];
    }

    if (check_brute_force_lock()) {
        $remaining = get_brute_force_remaining_time();
        return ['success' => false, 'errors' => [
            "Demasiados intentos. Espera $remaining minutos antes de intentar de nuevo."
        ]];
    }

    if ($email !== LOGIN_EMAIL) {
        record_failed_attempt();
        return ['success' => false, 'errors' => ['Credenciales incorrectas.']];
    }

    if (!password_verify($password, LOGIN_PASSWORD_HASH)) {
        record_failed_attempt();
        return ['success' => false, 'errors' => ['Credenciales incorrectas.']];
    }

    session_regenerate_id(true);
    $_SESSION['_authenticated'] = true;
    $_SESSION['_login_time'] = time();
    $_SESSION['_email'] = $email;
    reset_brute_force();

    return ['success' => true, 'errors' => []];
}

function logout(): void {
    init_session();
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $params['path'],
            'domain' => $params['domain'],
            'secure' => $params['secure'],
            'httponly' => true,
            'samesite' => 'Strict'
        ]);
    }

    session_destroy();
}

function generate_csrf_token(): string {
    if (empty($_SESSION['_csrf_token'])) {
        $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['_csrf_token'];
}

function verify_csrf_token(string $token): bool {
    if (empty($_SESSION['_csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['_csrf_token'], $token);
}

function check_brute_force_lock(): bool {
    if (!isset($_SESSION['_login_attempts'])) {
        return false;
    }
    $attempts = $_SESSION['_login_attempts'];
    $last_time = $_SESSION['_last_attempt_time'] ?? 0;
    $lockout_time = BRUTE_FORCE_LOCKOUT * 60;

    if ($attempts >= BRUTE_FORCE_MAX_ATTEMPTS && (time() - $last_time) < $lockout_time) {
        return true;
    }

    if ((time() - $last_time) >= $lockout_time) {
        reset_brute_force();
        return false;
    }

    return false;
}

function get_brute_force_remaining_time(): int {
    if (!isset($_SESSION['_last_attempt_time'])) return 0;
    $elapsed = time() - $_SESSION['_last_attempt_time'];
    $lockout = BRUTE_FORCE_LOCKOUT * 60;
    $remaining = $lockout - $elapsed;
    return max(0, ceil($remaining / 60));
}

function record_failed_attempt(): void {
    $_SESSION['_login_attempts'] = ($_SESSION['_login_attempts'] ?? 0) + 1;
    $_SESSION['_last_attempt_time'] = time();
}

function reset_brute_force(): void {
    unset($_SESSION['_login_attempts'], $_SESSION['_last_attempt_time']);
}
