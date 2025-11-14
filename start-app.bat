@echo off
echo ================================
echo   AI智能助手 - 快速启动
echo ================================
echo.

echo [1/2] 检查配置...
echo.

REM 检查是否有浏览器
where chrome >nul 2>&1
if %errorlevel% equ 0 (
    set BROWSER=chrome
    goto :open
)

where msedge >nul 2>&1
if %errorlevel% equ 0 (
    set BROWSER=msedge
    goto :open
)

where firefox >nul 2>&1
if %errorlevel% equ 0 (
    set BROWSER=firefox
    goto :open
)

:open
echo [2/2] 启动应用...
echo.

echo 提示：
echo - 如果这是第一次使用，建议先打开 reset-settings.html 重置设置
echo - 如果之前已经配置好，可以直接使用 index.html
echo.
echo 选择要打开的页面：
echo   1. reset-settings.html (重置设置，推荐首次使用)
echo   2. index.html (主应用)
echo   3. test-browser.html (测试连接)
echo.

set /p choice="请输入选项 (1/2/3): "

if "%choice%"=="1" (
    echo.
    echo 正在打开设置重置页面...
    start reset-settings.html
    echo.
    echo 请在浏览器中点击"重置为智谱AI"按钮
    echo 然后再次运行此脚本选择选项2打开主应用
) else if "%choice%"=="2" (
    echo.
    echo 正在打开主应用...
    start index.html
    echo.
    echo ✅ 应用已启动！
    echo.
    echo 使用提示：
    echo - 确保"使用代理模式"未勾选
    echo - 直接输入消息开始聊天
    echo - 按F12查看控制台调试信息
) else if "%choice%"=="3" (
    echo.
    echo 正在打开测试页面...
    start test-browser.html
    echo.
    echo 点击"测试连接"按钮验证API是否可用
) else (
    echo.
    echo 无效选项，默认打开主应用...
    start index.html
)

echo.
echo 如需帮助，请查看：
echo - FINAL-FIX.md (最终解决方案)
echo - SOLUTION.md (问题诊断)
echo - START-HERE.md (快速开始)
echo.
pause