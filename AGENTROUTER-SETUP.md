# AgentRouter API 配置指南

## 📋 配置信息

- **API地址**: `https://agentrouter.org`
- **API密钥**: `sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm`
- **支持模型**: GPT-3.5-turbo, GPT-4, GPT-5

## 🚀 快速开始

### 方法1：使用代理模式（推荐）

1. **启动代理服务器**
   ```bash
   # 双击运行
   start-proxy.bat
   
   # 或手动启动
   npm install
   npm start
   ```

2. **配置网页应用**
   - 打开网页应用
   - 进入设置
   - ✅ 勾选"使用代理模式"
   - API地址：`http://localhost:3001/api`
   - API密钥：`sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm`
   - 点击"测试连接"

### 方法2：直接连接（可能受CORS限制）

1. **配置网页应用**
   - API地址：`https://agentrouter.org`
   - API密钥：`sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm`
   - ❌ 不勾选"使用代理模式"

## 🧪 测试连接

### 快速测试
```bash
# 双击运行
test-connection.bat

# 或手动测试
node test-api.js
```

### 预期结果
```
✅ 测试成功！
AI回复: Hello! This is a test response from the API.
```

## 🔧 故障排除

### 1. "unauthorized client detected"
- **原因**: 直接网页访问被限制
- **解决**: 使用代理模式

### 2. 代理服务器启动失败
- 检查端口3001是否被占用
- 确认Node.js已安装
- 运行 `npm install` 安装依赖

### 3. 连接超时
- 检查网络连接
- 确认防火墙设置
- 尝试重启代理服务器

### 4. API密钥错误
- 确认密钥完整性
- 检查是否有额外的空格或字符

## 📊 支持的功能

- ✅ 文本对话
- ✅ 多轮对话
- ✅ 温度调节
- ✅ 最大令牌限制
- ✅ 模型选择
- ✅ 对话历史保存

## 🔒 安全说明

- API密钥已预配置，仅用于测试
- 代理服务器仅在本地运行
- 所有通信通过HTTPS加密
- 不会存储或泄露对话内容

## 📝 使用建议

1. **首次使用**: 建议先运行连接测试
2. **生产使用**: 考虑使用自己的API密钥
3. **网络问题**: 优先使用代理模式
4. **调试问题**: 查看浏览器控制台和代理服务器日志

## 🆘 获取帮助

如果遇到问题：
1. 查看控制台错误信息
2. 运行连接测试脚本
3. 检查代理服务器日志
4. 联系AgentRouter支持团队