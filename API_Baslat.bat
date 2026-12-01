@echo off
title FutbolcuBul API Sunucusu (2026-2027)
color 0A
echo ========================================================
echo   FutbolcuBul API ve MSSQL Sunucusu Baslatiliyor...
echo ========================================================
echo.
echo Sunucu calisirken bu pencereyi kapatmayin.
echo Web Sitesi: https://localhost:7000 / http://localhost:5000
echo.
cd /d "C:\Users\Monster\Desktop\Proje Yönetimi Oyun\FutbolcuBulAPI"
dotnet run --launch-profile "http"
pause
