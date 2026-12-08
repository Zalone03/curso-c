@echo off
title Curso de C
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js nao encontrado. Instale em https://nodejs.org & pause & exit /b)
where gcc >nul 2>nul || (echo Aviso: gcc nao encontrado. O curso abre, mas nao vai compilar codigo.)
node servidor.js --abrir
pause
