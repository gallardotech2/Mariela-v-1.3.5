# Mariela — Portal de Recuerdos

Portal web personal con sistema de autenticación y módulos interactivos temáticos.

## Archivos principales

| Archivo | Función |
|---------|---------|
| `index.php` | Verifica sesión, incluye `index.html` |
| `index.html` | Página principal (protegida) |
| `login.php` | Formulario de inicio de sesión |
| `.htaccess` | Seguridad, cache y compresión Apache |

## Carpetas

| Carpeta | Contenido |
|---------|-----------|
| `css/` | Estilos: main, componentes, responsive |
| `js/` | Scripts: config, countdown, partículas, main |
| `php/` | Backend: config, auth, logout, security |
| `img/` | Imágenes del portal |
| `modules/` | Módulos: San Valentín, Eythan IA, 20 Rosas |

## Login

- Entrada por `index.php`; sin sesión → redirige a `login.php`
- Seguridad: sesiones HTTP-only, CSRF, anti-brute force (5 intentos → 15 min bloqueo), timeout 30 min
- Credenciales en `php/config.php` (email + bcrypt)

## Requisitos

- PHP 7.4+
- Apache con mod_rewrite
- Navegador moderno

## Hosting

Compatible con InfinityFree. Sin base de datos ni dependencias externas.
