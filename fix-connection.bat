@echo off
echo ================================
echo   连接问题一键修复工具
echo ================================
echo.

echo [1/4] 检查Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未安装Node.js
    echo 请从 https://nodejs.org/ 下载安装
    pause
    exit /b 1
)
echo ✅ Node.js已安装

echo.
echo [2/4] 安装依赖...
if not exist node_modules (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)
echo ✅ 依赖已安装

echo.
echo [3/4] 运行诊断...
node diagnose.js

echo.
echo [4/4] 启动代理服务器...
echo.
echo 提示：代理服务器将在新窗口启动
echo 如果连接失败，请在网页设置中：
echo   1. 勾选"使用代理模式"
echo   2. API地址设为：http://localhost:3001/api
echo   3. 点击"测试连接"
echo.
pause

start "GPT代理服务器" cmd /k "npm start"

echo.
echo ✅ 修复完成！
echo 代理服务器已在新窗口启动
echo 现在可以打开网页应用测试了
echo.
pause