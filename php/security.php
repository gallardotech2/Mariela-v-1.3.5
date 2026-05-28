<?php
function prevent_directory_traversal($path) {
    $real_base = realpath(BASE_PATH);
    $real_path = realpath($path);
    if ($real_path === false || strpos($real_path, $real_base) !== 0) {
        http_response_code(403);
        die('Acceso denegado');
    }
    return $real_path;
}

function generate_csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf_token($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}
