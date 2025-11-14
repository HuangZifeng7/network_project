// 修复renderMath方法的脚本
const fs = require('fs');

let content = fs.readFileSync('script.js', 'utf8');

// 查找并替换renderMath方法
const oldRenderMath = /\/\/ 渲染数学公式[\s\S]*?renderMath\(element\)[\s\S]*?\{[\s\S]*?if \(typeof renderMathInElement[\s\S]*?\}[\s\S]*?\}/;

const newRenderMath = `// 渲染数学公式
    renderMath(element) {
        // 等待KaTeX加载完成
        if (typeof renderMathInElement === 'undefined') {
            console.warn('KaTeX未加载，等待加载...');
            setTimeout(() => this.renderMath(element), 100);
            return;
        }
        
        try {
            renderMathInElement(element, {
                delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '\\\\[', right: '\\\\]', display: true},
                    {left: '$', right: '$', display: false},
                    {left: '\\\\(', right: '\\\\)', display: false}
                ],
                throwOnError: false,
                errorColor: '#cc0000',
                strict: false
            });
            console.log('数学公式渲染完成');
        } catch (e) {
            console.error('数学公式渲染失败:', e);
        }
    }`;

content = content.replace(oldRenderMath, newRenderMath);

fs.writeFileSync('script.js', content, 'utf8');
console.log('✅ renderMath方法已修复！');