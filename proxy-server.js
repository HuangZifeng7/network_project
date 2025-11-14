// 简单的代理服务器，用于绕过CORS限制
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3001;

// 启用CORS
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-API-Key']
}));

// 代理中间件
const proxyMiddleware = createProxyMiddleware({
    target: 'https://agentrouter.org',
    changeOrigin: true,
    pathRewrite: {
        '^/api': '/v1' // 将 /api 重写为 /v1
    },
    onProxyReq: (proxyReq, req, res) => {
        // 修改请求头，模拟真实浏览器
        proxyReq.setHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        proxyReq.setHeader('Referer', 'https://agentrouter.org/');
        proxyReq.setHeader('Origin', 'https://agentrouter.org');
        
        console.log('代理请求:', req.method, req.url);
        console.log('请求头:', req.headers);
    },
    onProxyRes: (proxyRes, req, res) => {
        console.log('代理响应:', proxyRes.statusCode, proxyRes.statusMessage);
    },
    onError: (err, req, res) => {
        console.error('代理错误:', err);
        res.status(500).json({ error: '代理服务器错误', details: err.message });
    }
});

// 使用代理
app.use('/api', proxyMiddleware);

// 健康检查
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: '代理服务器运行正常' });
});

app.listen(PORT, () => {
    console.log(`代理服务器运行在 http://localhost:${PORT}`);
    console.log(`API代理地址: http://localhost:${PORT}/api`);
});