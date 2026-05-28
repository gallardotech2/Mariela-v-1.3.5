<?php
require_once __DIR__ . '/php/auth.php';
init_session();
require_login();
require __DIR__ . '/index.html';
