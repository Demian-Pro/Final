# LabControl

Sistema de Gestión y Control de Laboratorios de Cómputo.
PHP 8 + MySQL/MariaDB + HTML, CSS y JavaScript sin frameworks.

**Demo en línea:** `https://TU_USUARIO.github.io/LabControl/`
(funciona sin servidor: los datos se guardan en tu navegador; añade `?reset` a la URL para reiniciarlos).

## Cuentas de prueba
| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `Admin123*` |
| Encargado | `encargado` | `Encargado123*` |

## Instalación local (XAMPP)
1. Copia la carpeta en `C:\xampp\htdocs\` y enciende **Apache** y **MySQL**.
2. En `http://localhost/phpmyadmin` importa `database/01_estructura.sql` y luego `database/02_datos_ejemplo.sql`.
3. Abre `http://localhost/LabControl/public/`.

Para otra contraseña o puerto de MySQL, copia `config/config.local.example.php` como `config/config.local.php` (no se sube a Git).
Sin Apache: doble clic en `iniciar_servidor.bat` y entra a `http://localhost:8000`.

## Publicar la demo en GitHub Pages
En el repositorio: **Settings → Pages → Source: GitHub Actions**. Cada `push` a `main` la actualiza.

## Licencia
[MIT](LICENSE)
