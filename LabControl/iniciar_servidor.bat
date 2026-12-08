@echo off
cd /d "%~dp0"
echo LabControl en http://localhost:8000  (recuerda encender MySQL en XAMPP)
start "" http://localhost:8000
"C:\xampp\php\php.exe" -S localhost:8000 -t public
pause
