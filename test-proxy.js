// 测试代理服务器连接
const http = require('http');

const API_KEY = 'sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm';
const PROXY_URL = 'http://localhost:3001/api/chat/completions';

console.log('=== 代理服务器连接测试 ===');
console.log('代理地址:', PROXY_URL);
console.log('API密钥:', API_KEY.substring(0, 10) + '...');
console.log('');

const testData = JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [
        { role: 'user', content: 'Hello, this is a test message through proxy.' }
    ],
    max_tokens: 50,
    temperature: 0.7
});

const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/chat/completions',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(testData)
    }
};

console.log('发送代理测试请求...');
console.log('请求头:', JSON.stringify(options.headers, null, 2));
console.log('');

const req = http.request(options, (res) => {
    console.log('=== 代理响应信息 ===');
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
                console.log('✅ 代理测试成功！');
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
    console.error('❌ 代理请求失败:', e.message);
    console.log('');
    console.log('请确认代理服务器是否正在运行：');
    console.log('1. 运行 npm start 启动代理服务器');
    console.log('2. 确认端口3001未被占用');
});

req.write(testData);
req.end();

// 设置超时
setTimeout(() => {
    console.log('❌ 请求超时');
    process.exit(1);
}, 10000);