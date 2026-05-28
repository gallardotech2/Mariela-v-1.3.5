<?php
require_once __DIR__ . '/auth.php';
init_session();
logout();
header('Location: /login.php');
exit;
