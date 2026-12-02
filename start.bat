@echo off
chcp 65001 >nul
cd /d "%~dp0backend"
echo 正在启动网易云音乐网站后端（端口 3109）...
start "NeteaseCloudBackend" node server.js
timeout /t 2 /nobreak >nul
start "" http://localhost:3109
echo.
echo 后端已在独立窗口运行，浏览器已打开 http://localhost:3109
echo 提示：关闭标题为 "NeteaseCloudBackend" 的窗口即可停止网站。
pause
