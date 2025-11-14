// API连接诊断工具
const https = require('https');
const http = require('http');

console.log('=== API 连接诊断工具 ===\n');

// 配置信息
const configs = [
    {
        name: 'AgentRouter',
        apiKey: 'sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm',
        apiUrl: 'https://agentrouter.org/v1/chat/completions',
        hostname: 'agentrouter.org',
        path: '/v1/chat/completions',
        model: 'gpt-3.5-turbo'
    },
    {
        name: '本地代理',
        apiKey: 'sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm',
        apiUrl: 'http://localhost:3001/api/chat/completions',
        hostname: 'localhost',
        path: '/api/chat/completions',
        port: 3001,
        useHttp: true,
        model: 'gpt-3.5-turbo'
    }
];

function testConnection(config) {
    return new Promise((resolve) => {
        console.log(`\n--- 测试 ${config.name} ---`);
        console.log(`地址: ${config.apiUrl}`);
        console.log(`密钥: ${config.apiKey.substring(0, 15)}...`);

        const testData = JSON.stringify({
            model: config.model,
            messages: [{ role: 'user', content: 'Hello' }],
            max_tokens: 10
        });

        const options = {
            hostname: config.hostname,
            port: config.port || (config.useHttp ? 80 : 443),
            path: config.path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`,
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Content-Length': Buffer.byteLength(testData)
            }
        };

        if (!config.useHttp) {
            options.headers['Referer'] = `https://${config.hostname}/`;
            options.headers['Origin'] = `https://${config.hostname}`;
        }

        console.log('发送请求...');

        const protocol = config.useHttp ? http : https;
        const req = protocol.request(options, (res) => {
            console.log(`状态码: ${res.statusCode} ${res.statusMessage}`);

            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    if (res.statusCode === 200 && jsonData.choices) {
                        console.log('✅ 连接成功！');
                        console.log(`回复: ${jsonData.choices[0].message.content}`);
                    } else if (jsonData.error) {
                        console.log('❌ API错误:', jsonData.error.message || jsonData.error);
                    } else {
                        console.log('⚠️  响应异常:', JSON.stringify(jsonData).substring(0, 200));
                    }
                } catch (e) {
                    console.log('❌ 响应解析失败');
                    console.log('原始响应:', data.substring(0, 500));
                }
                resolve();
            });
        });

        req.on('error', (e) => {
            console.log('❌ 连接失败:', e.message);
            if (e.code === 'ECONNREFUSED') {
                console.log('提示: 服务器拒绝连接，请检查：');
                console.log('  1. 服务器是否正在运行');
                console.log('  2. 地址和端口是否正确');
            } else if (e.code === 'ENOTFOUND') {
                console.log('提示: 无法解析域名，请检查：');
                console.log('  1. 网络连接是否正常');
                console.log('  2. 域名是否正确');
            }
            resolve();
        });

        req.setTimeout(10000, () => {
            console.log('❌ 请求超时');
            req.destroy();
            resolve();
        });

        req.write(testData);
        req.end();
    });
}

async function runDiagnostics() {
    console.log('开始诊断...\n');
    
    for (const config of configs) {
        await testConnection(config);
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n=== 诊断完成 ===');
    console.log('\n建议：');
    console.log('1. 如果AgentRouter直连失败，使用本地代理模式');
    console.log('2. 如果本地代理失败，请先运行: npm start');
    console.log('3. 如果都失败，检查网络连接和防火墙设置');
}

runDiagnostics();