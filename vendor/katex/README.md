KaTeX 本地文件
=================

本目录用于存放 KaTeX 静态资源，避免浏览器对第三方 CDN 的 Tracking Prevention 拦截。

快速使用说明
---------------
1. 在项目根目录打开 PowerShell（Windows）：

```powershell
# 运行下载脚本（会把文件放到 vendor/katex 目录）
.\vendor\katex\download-katex.ps1
```

2. 启动一个本地静态服务器并打开页面（推荐）：

```powershell
# 在项目根目录运行（例如端口 5500）
python -m http.server 5500
# 浏览器打开 http://localhost:5500/index-simple.html
```

备注
-----
- 如果你在中国大陆且访问 jsdelivr 速度慢或被限制，请替换为其它可用镜像或手动上传 KaTeX 文件到该目录。
- 若需要支持 KaTeX 字体或额外资源，请根据 KaTeX 文档下载所需文件并放入同目录。