// 智谱AI API连接测试脚本
const https = require('https');

// 智谱AI API密钥
const API_KEY = 'a5a2b748568b441faa220fc330a64a75.ovQ1K8Dysx1G2Z93';
const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

console.log('=== 智谱AI API 连接测试 ===');
console.log('API地址:', API_URL);
console.log('API密钥:', API_KEY.substring(0, 10) + '...');
console.log('');

const testData = JSON.stringify({
    model: 'glm-4',
    messages: [
        { role: 'user', content: '你好，这是一条测试消息。' }
    ],
    max_tokens: 100,
    temperature: 0.7,
    top_p: 0.7,
    stream: false
});

const options = {
    hostname: 'open.bigmodel.cn',
    port: 443,
    path: '/api/paas/v4/chat/completions',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Content-Length': Buffer.byteLength(testData)
    }
};

console.log('发送测试请求...');
console.log('模型: glm-4');
console.log('');

const req = https.request(options, (res) => {
    console.log('=== 响应信息 ===');
    console.log('状态码:', res.statusCode, res.statusMessage);
    console.log('');

    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('=== 响应内容 ===');
        try {
            const jsonData = JSON.parse(data);
            console.log('JSON响应:', JSON.stringify(jsonData, null, 2));
            
            if (jsonData.choices && jsonData.choices[0]) {
                console.log('');
                console.log('✅ 测试成功！');
                console.log('AI回复:', jsonData.choices[0].message.content);
                console.log('');
                console.log('使用信息:');
                if (jsonData.usage) {
                    console.log('- 输入令牌:', jsonData.usage.prompt_tokens);
                    console.log('- 输出令牌:', jsonData.usage.completion_tokens);
                    console.log('- 总令牌:', jsonData.usage.total_tokens);
                }
            } else if (jsonData.error) {
                console.log('');
                console.log('❌ API错误:', jsonData.error.message || jsonData.error);
            }
        } catch (e) {
            console.log('原始响应:', data);
            console.log('');
            console.log('❌ 响应解析失败:', e.message);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ 请求失败:', e.message);
});

req.write(testData);
req.end();

// 设置超时
setTimeout(() => {
    console.log('❌ 请求超时');
    process.exit(1);
}, 30000);