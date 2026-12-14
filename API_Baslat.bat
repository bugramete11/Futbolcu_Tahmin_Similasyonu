@echo off
title FutbolcuBul API Sunucusu (2026-2027)
color 0A
echo ========================================================
echo   FutbolcuBul API ve MSSQL Sunucusu Baslatiliyor...
echo ========================================================
echo.
echo Sunucu calisirken bu pencereyi kapatmayin.
echo Web Sitesi: http://localhost:5000 (Swagger)
echo.
cd /d "%~dp0FutbolcuBulAPI"
start http://localhost:5000/swagger
dotnet run --launch-profile "http"
pause
