// API连接测试脚本
const https = require('https');

const API_KEY = 'sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm';
const API_URL = 'https://agentrouter.org/v1/chat/completions';

console.log('=== AgentRouter API 连接测试 ===');
console.log('API地址:', API_URL);
console.log('API密钥:', API_KEY.substring(0, 10) + '...');
console.log('');

const testData = JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [
        { role: 'user', content: 'Hello, this is a test message.' }
    ],
    max_tokens: 50,
    temperature: 0.7
});

const options = {
    hostname: 'agentrouter.org',
    port: 443,
    path: '/v1/chat/completions',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://agentrouter.org/',
        'Origin': 'https://agentrouter.org',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
        'Cache-Control': 'no-cache',
        'Content-Length': Buffer.byteLength(testData)
    }
};

console.log('发送测试请求...');
console.log('请求头:', JSON.stringify(options.headers, null, 2));
console.log('');

const req = https.request(options, (res) => {
    console.log('=== 响应信息 ===');
    console.log('状态码:', res.statusCode, res.statusMessage);
    console.log('响应头:', JSON.stringify(res.headers, null, 2));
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
            } else if (jsonData.error) {
                console.log('');
                console.log('❌ API错误:', jsonData.error.message);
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