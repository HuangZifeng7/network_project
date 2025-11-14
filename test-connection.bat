@echo off
echo =================================
echo    AgentRouter API 连接测试
echo =================================
echo.

REM 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未检测到Node.js，请先安装Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo 正在测试API连接...
echo API地址: https://agentrouter.org/v1/chat/completions
echo API密钥: sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm
echo.

node test-api.js

echo.
echo 测试完成！
pause