@echo off
echo ================================
echo    智谱AI 连接测试
echo ================================
echo.

REM 检查Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未检测到Node.js
    echo 请从 https://nodejs.org/ 下载安装
    pause
    exit /b 1
)

echo 正在测试智谱AI连接...
echo API地址: https://open.bigmodel.cn/api/paas/v4/chat/completions
echo API密钥: a5a2b748568b441faa220fc330a64a75.ovQ1K8Dysx1G2Z93
echo 模型: glm-4
echo.

node test-zhipu.js

echo.
echo 测试完成！
echo.
echo 如果测试成功，你可以直接使用网页应用，无需代理。
echo 如果测试失败，请检查：
echo   1. 网络连接是否正常
echo   2. API密钥是否正确
echo   3. 账户余额是否充足
echo.
pause