# 快速启动指南

## 🚨 连接失败？按这个顺序排查！

### 第1步：运行诊断工具
```bash
# 双击运行
diagnose.bat

# 或手动运行
node diagnose.js
```

这会自动测试所有连接，告诉你哪里出了问题。

---

## 📋 常见问题快速解决

### 问题1：CORS / 跨域错误
**症状**：提示"CORS"、"跨域"、"Access-Control-Allow-Origin"

**解决方案**：
1. 启动代理服务器：
   ```bash
   start-proxy.bat
   ```
2. 在网页设置中：
   - ✅ 勾选"使用代理模式"
   - API地址改为：`http://localhost:3001/api`
3. 测试连接

---

### 问题2：Unauthorized / 401错误
**症状**：提示"unauthorized"、"401"、"认证失败"

**解决方案**：
1. 检查API密钥是否正确（没有多余空格）
2. 确认API密钥未过期
3. 检查账户余额
4. 对于AgentRouter，尝试使用代理模式

---

### 问题3：网络连接失败
**症状**：提示"network"、"fetch failed"、"连接失败"

**解决方案**：
1. 检查网络连接
2. 确认API地址正确
3. 尝试ping目标服务器
4. 检查防火墙设置
5. 使用代理模式

---

### 问题4：代理服务器连接失败
**症状**：提示"ECONNREFUSED"、"localhost:3001"

**解决方案**：
1. 确认代理服务器正在运行
2. 运行：`start-proxy.bat`
3. 看到"代理服务器运行在 http://localhost:3001"提示
4. 然后再测试网页应用

---

## 🎯 推荐配置方案

### 方案A：AgentRouter（需要代理）
```
1. 运行：start-proxy.bat
2. 设置：
   - API地址：http://localhost:3001/api
   - API密钥：sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm
   - ✅ 使用代理模式
   - 模型：GPT-3.5-Turbo
3. 测试连接
```

### 方案B：智谱AI（通常不需要代理）
```
1. 获取智谱AI密钥：https://open.bigmodel.cn/
2. 设置：
   - API地址：https://open.bigmodel.cn/api/paas/v4
   - API密钥：你的智谱AI密钥
   - ❌ 不使用代理模式
   - 模型：GLM-4-Air
3. 测试连接
```

### 方案C：其他OpenAI兼容服务
```
1. 设置：
   - API地址：服务商提供的地址
   - API密钥：你的密钥
   - 根据需要选择是否使用代理
   - 模型：选择支持的模型
2. 测试连接
```

---

## 🔍 详细诊断步骤

### 1. 测试直连
```bash
node test-api.js
```
如果成功 → 直接使用，不需要代理
如果失败 → 继续下一步

### 2. 启动代理
```bash
start-proxy.bat
```
看到"代理服务器运行在..."提示 → 继续下一步
如果失败 → 检查Node.js安装和端口占用

### 3. 测试代理
在网页应用中：
- 勾选"使用代理模式"
- API地址：http://localhost:3001/api
- 点击"测试连接"

### 4. 查看日志
- 浏览器控制台（F12 → Console）
- 代理服务器终端输出
- 查找具体错误信息

---

## 📞 获取帮助

如果以上方法都不行：

1. **运行完整诊断**：
   ```bash
   node diagnose.js > diagnosis.txt
   ```

2. **收集信息**：
   - diagnosis.txt 文件内容
   - 浏览器控制台截图
   - 代理服务器日志
   - 你的配置信息（隐藏密钥）

3. **查看文档**：
   - `AGENTROUTER-SETUP.md` - AgentRouter配置
   - `ZHIPU-SETUP.md` - 智谱AI配置
   - `PROXY-SETUP.md` - 代理服务器配置

---

## ✅ 成功标志

连接成功后，你应该看到：
- ✅ "连接成功"提示
- ✅ 测试消息的AI回复
- ✅ 可以正常发送和接收消息

---

## 💡 小贴士

1. **首次使用**：建议先用智谱AI测试（不需要代理）
2. **AgentRouter**：必须使用代理模式
3. **调试模式**：打开F12查看详细日志
4. **网络问题**：尝试切换网络或使用VPN
5. **定期更新**：保持Node.js和依赖包最新