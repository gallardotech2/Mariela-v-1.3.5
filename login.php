<?php
require_once __DIR__ . '/php/auth.php';
init_session();

if (is_logged_in()) {
    header('Location: /');
    exit;
}

$errors = [];
$email_value = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $csrf_token = $_POST['_csrf_token'] ?? '';
    if (!verify_csrf_token($csrf_token)) {
        $errors[] = 'Error de seguridad. Intenta de nuevo.';
    } else {
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $email_value = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');

        $result = validate_login($email, $password);
        if ($result['success']) {
            $redirect = $_SESSION['_redirect_after'] ?? '/';
            unset($_SESSION['_redirect_after']);
            header("Location: $redirect");
            exit;
        }
        $errors = $result['errors'];
    }

    generate_csrf_token();
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MAr - Acceso Privado</title>
    <link rel="stylesheet" href="css/main.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        .login-page {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 24px;
        }
        .login-card {
            padding: 48px 40px;
            max-width: 420px;
            width: 100%;
            text-align: center;
        }
        .login-title {
            font-family: 'Playfair Display', serif;
            font-size: 36px;
            color: var(--primary-dark);
            margin-bottom: 8px;
        }
        .login-subtitle {
            font-size: 14px;
            color: var(--text-light);
            margin-bottom: 36px;
            font-weight: 300;
        }
        .login-divider {
            width: 50px;
            height: 2px;
            background: linear-gradient(90deg, var(--primary), var(--primary-light));
            margin: 0 auto 32px;
            border-radius: 2px;
        }
        .form-group {
            margin-bottom: 20px;
            text-align: left;
        }
        .form-label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: var(--text-light);
            margin-bottom: 6px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }
        .form-input {
            width: 100%;
            padding: 14px 16px;
            background: rgba(255, 255, 255, 0.6);
            border: 1px solid var(--glass-border);
            border-radius: 12px;
            font-size: 15px;
            color: var(--text);
            font-family: 'Inter', sans-serif;
            transition: border-color 0.3s, box-shadow 0.3s;
            outline: none;
        }
        .form-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(248, 165, 194, 0.2);
        }
        .form-input::placeholder {
            color: var(--text-light);
            opacity: 0.6;
        }
        .login-btn {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, var(--primary), var(--primary-dark));
            border: none;
            border-radius: 12px;
            color: white;
            font-size: 15px;
            font-weight: 600;
            font-family: 'Inter', sans-serif;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
            letter-spacing: 0.5px;
            margin-top: 4px;
        }
        .login-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(248, 165, 194, 0.35);
        }
        .login-btn:active {
            transform: translateY(0);
        }
        .error-alert {
            background: rgba(255, 107, 107, 0.1);
            border: 1px solid rgba(255, 107, 107, 0.25);
            border-radius: 12px;
            padding: 12px 16px;
            margin-bottom: 24px;
            text-align: left;
        }
        .error-alert p {
            color: #d63031;
            font-size: 13px;
            line-height: 1.5;
        }
        .error-alert p + p {
            margin-top: 6px;
            padding-top: 6px;
            border-top: 1px solid rgba(255, 107, 107, 0.15);
        }
        .login-footer {
            margin-top: 24px;
            font-size: 12px;
            color: var(--text-light);
        }
        .lock-icon-lg {
            font-size: 48px;
            margin-bottom: 8px;
        }
        @media (max-width: 768px) {
            .login-page {
                padding: 16px;
            }
            .login-card {
                padding: 36px 28px;
            }
            .login-title {
                font-size: 32px;
            }
            .login-subtitle {
                font-size: 13px;
                margin-bottom: 28px;
            }
            .form-input {
                padding: 12px 14px;
                font-size: 16px;
            }
            .login-btn {
                padding: 13px;
                font-size: 14px;
            }
        }
        @media (max-width: 480px) {
            .login-page {
                padding: 12px;
            }
            .login-card {
                padding: 28px 20px;
            }
            .login-title {
                font-size: 26px;
            }
            .login-subtitle {
                font-size: 12px;
                margin-bottom: 24px;
            }
            .form-group {
                margin-bottom: 16px;
            }
            .form-input {
                padding: 11px 12px;
                font-size: 15px;
            }
            .login-btn {
                padding: 12px;
                font-size: 14px;
            }
            .lock-icon-lg {
                font-size: 40px;
            }
            .error-alert {
                padding: 10px 14px;
            }
        }
    </style>
</head>
<body>
    <div class="bg-gradient"></div>

    <div class="login-page">
        <div class="login-card glass-card">
            <div class="lock-icon-lg">🔐</div>
            <h1 class="login-title">Acceso Privado</h1>
            <p class="login-subtitle">Ingresa tus credenciales para continuar</p>
            <div class="login-divider"></div>

            <?php if (!empty($errors)): ?>
            <div class="error-alert">
                <?php foreach ($errors as $error): ?>
                <p><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p>
                <?php endforeach; ?>
            </div>
            <?php endif; ?>

            <form method="POST" action="login.php" autocomplete="off">
                <input type="hidden" name="_csrf_token" value="<?= generate_csrf_token() ?>">

                <div class="form-group">
                    <label class="form-label" for="email">Correo Electrónico</label>
                    <input class="form-input" type="email" id="email" name="email"
                           placeholder="tucorreo@ejemplo.com"
                           value="<?= $email_value ?>"
                           required autofocus>
                </div>

                <div class="form-group">
                    <label class="form-label" for="password">Contraseña</label>
                    <input class="form-input" type="password" id="password" name="password"
                           placeholder="••••••••" required>
                </div>

                <button class="login-btn" type="submit">Entrar</button>
            </form>

            <p class="login-footer">MAr &copy; 2026 — Portal Privado</p>
        </div>
    </div>
</body>
</html>
