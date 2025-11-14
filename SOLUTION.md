# ✅ 解决"连接失败"问题

## 🎯 你的情况

- ✅ `test-browser.html` 测试成功 → 智谱AI可以直接访问
- ❌ 主应用连接失败 → 因为勾选了"使用代理模式"但代理服务器没运行

## 🚀 立即解决（3秒钟）

### 方法1：使用重置工具（最简单）

```bash
# 用浏览器打开
reset-settings.html
```

点击"重置为智谱AI"按钮，然后打开 `index.html` 就能用了！

### 方法2：手动修改设置

1. 打开 `index.html`
2. 点击左下角"设置"按钮
3. **❌ 取消勾选"使用代理模式"**
4. 点击"保存设置"
5. 点击"测试连接"
6. 完成！

## 📋 为什么会失败？

你看到的错误：
```
POST http://localhost:3001/api/chat/completions 
net::ERR_CONNECTION_REFUSED
```

**原因：**
- 你勾选了"使用代理模式"
- 应用尝试连接 `localhost:3001`（代理服务器）
- 但代理服务器没有运行
- 所以连接被拒绝

**解决：**
- 智谱AI支持浏览器直接访问（test-browser.html已证明）
- 不需要代理
- 取消勾选"使用代理模式"即可

## 🎓 什么时候需要代理？

### 不需要代理：
- ✅ 智谱AI（已测试可用）
- ✅ 大部分支持CORS的API服务

### 需要代理：
- ❌ AgentRouter（有客户端限制）
- ❌ 某些不支持CORS的服务

## 📊 完整配置对照表

### 智谱AI配置（推荐）
```
✅ 正确配置：
- API地址：https://open.bigmodel.cn/api/paas/v4
- API密钥：a5a2b748568b441faa220fc330a64a75.ovQ1K8Dysx1G2Z93
- 使用代理：❌ 不勾选
- 模型：GLM-4-Air

❌ 错误配置：
- 使用代理：✅ 勾选了（这会导致连接失败）
```

### AgentRouter配置（需要代理）
```
✅ 正确配置：
1. 先运行：start-proxy.bat
2. 然后设置：
   - API地址：http://localhost:3001/api
   - API密钥：sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm
   - 使用代理：✅ 勾选
   - 模型：GPT-3.5-Turbo
```

## 🔧 故障排除流程

```
1. test-browser.html 能用吗？
   ├─ ✅ 能用 → 不需要代理
   │   └─ 取消勾选"使用代理模式"
   │
   └─ ❌ 不能用（CORS错误）→ 需要代理
       └─ 运行 start-proxy.bat
       └─ 勾选"使用代理模式"
       └─ API地址改为 http://localhost:3001/api
```

## 💡 快速检查清单

在主应用中按F12，查看Console：

### 如果看到：
```
ERR_CONNECTION_REFUSED
localhost:3001
```
**问题：** 勾选了代理但代理没运行
**解决：** 取消勾选"使用代理模式"

### 如果看到：
```
CORS
Access-Control-Allow-Origin
```
**问题：** API不支持浏览器直接访问
**解决：** 启动代理服务器并勾选"使用代理模式"

### 如果看到：
```
401 Unauthorized
```
**问题：** API密钥错误
**解决：** 检查API密钥是否正确

## 🎉 现在开始

1. 打开 `reset-settings.html`
2. 点击"重置为智谱AI"
3. 打开 `index.html`
4. 开始聊天！

或者直接在主应用设置中取消勾选"使用代理模式"。

---

**记住：智谱AI不需要代理！**