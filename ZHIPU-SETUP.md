# 智谱AI (GLM) 配置指南

## 📋 智谱AI简介

智谱AI是由清华大学KEG实验室和智谱AI公司联合开发的大语言模型，包括GLM-4、GLM-3等系列模型。

## 🔑 获取API密钥

1. 访问智谱AI开放平台：https://open.bigmodel.cn/
2. 注册并登录账号
3. 进入"API密钥"页面
4. 创建新的API密钥
5. 复制保存你的API密钥

## 🎯 支持的模型

### GLM-4 系列（推荐）
- **glm-4**: 最新旗舰模型，综合能力最强
- **glm-4-plus**: 增强版，更强的推理能力
- **glm-4-air**: 轻量版，速度快，成本低
- **glm-4-airx**: 超轻量版，极速响应
- **glm-4-flash**: 闪电版，最快响应速度

### GLM-3 系列
- **glm-3-turbo**: 高性价比模型

## 🚀 配置步骤

### 1. 在网页应用中配置

1. 打开网页应用设置
2. **API地址**: `https://open.bigmodel.cn/api/paas/v4`
3. **API密钥**: 输入你的智谱AI密钥
4. **模型选择**: 从"智谱AI系列"中选择模型
5. **使用代理模式**: 通常不需要（智谱AI支持CORS）
6. 点击"测试连接"验证

### 2. 快速预设

点击"智谱AI"预设按钮，自动填入API地址。

## 🧪 测试连接

### 修改测试脚本
编辑 `test-zhipu.js`，替换你的API密钥：
```javascript
const API_KEY = 'YOUR_ZHIPU_API_KEY';
```

### 运行测试
```bash
node test-zhipu.js
```

### 预期结果
```
✅ 测试成功！
AI回复: 你好！我是智谱AI助手...
```

## 📊 API格式说明

### 请求格式
```json
{
  "model": "glm-4",
  "messages": [
    {"role": "user", "content": "你好"}
  ],
  "temperature": 0.7,
  "top_p": 0.7,
  "max_tokens": 2048,
  "stream": false
}
```

### 响应格式
```json
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "你好！有什么我可以帮助你的吗？"
      }
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

## 💰 计费说明

智谱AI按令牌数量计费，不同模型价格不同：

- **GLM-4**: 约 ¥0.1/千tokens
- **GLM-4-Air**: 约 ¥0.001/千tokens
- **GLM-4-Flash**: 约 ¥0.0001/千tokens

具体价格请查看官方文档。

## 🔧 常见问题

### 1. 认证失败
- 检查API密钥是否正确
- 确认密钥未过期
- 检查账户余额

### 2. 模型不可用
- 确认选择的模型名称正确
- 检查账户是否有权限使用该模型

### 3. 请求超时
- 检查网络连接
- 尝试使用更快的模型（如glm-4-flash）

### 4. CORS错误
- 智谱AI通常支持CORS
- 如果遇到问题，可以启用代理模式

## 🆚 与OpenAI的区别

| 特性 | OpenAI | 智谱AI |
|------|--------|--------|
| API地址 | api.openai.com/v1 | open.bigmodel.cn/api/paas/v4 |
| 认证方式 | Bearer Token | Bearer Token |
| 响应格式 | 兼容 | 兼容 |
| 中文能力 | 良好 | 优秀 |
| 价格 | 较高 | 较低 |

## 📚 参考资源

- 官方文档: https://open.bigmodel.cn/dev/api
- 开发者社区: https://open.bigmodel.cn/forum
- API示例: https://github.com/zhipuai

## 🎉 使用建议

1. **首次使用**: 建议从glm-4-air开始测试
2. **生产环境**: 根据需求选择合适的模型
3. **成本优化**: 使用flash版本可大幅降低成本
4. **中文任务**: 智谱AI在中文理解上表现优秀

## 🔒 安全提示

- 不要在代码中硬编码API密钥
- 定期轮换API密钥
- 监控API使用量和费用
- 设置合理的速率限制