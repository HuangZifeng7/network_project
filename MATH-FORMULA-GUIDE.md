# 数学公式渲染指南

## 📐 功能说明

你的AI聊天应用现在支持使用KaTeX渲染LaTeX数学公式，可以显示各种复杂的数学表达式。

## ✨ 支持的公式格式

### 1. 行内公式（Inline Math）

在文本中嵌入小型公式，使用以下任一格式：

- `\( 公式 \)` - LaTeX标准格式
- `$ 公式 $` - 简化格式

**示例：**
```
爱因斯坦质能方程 \( E = mc^2 \) 很重要。
或者：爱因斯坦质能方程 $E = mc^2$ 很重要。
```

**效果：** 爱因斯坦质能方程 E = mc² 很重要。

### 2. 块级公式（Display Math）

独立显示的大型公式，使用以下任一格式：

- `\[ 公式 \]` - LaTeX标准格式
- `$$ 公式 $$` - 简化格式

**示例：**
```
\[ \int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2} \]

或者：

$$ \int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2} $$
```

## 📝 常用公式示例

### 基础数学

```latex
# 分数
\( \frac{a}{b} \)

# 根号
\( \sqrt{x} \) 或 \( \sqrt[n]{x} \)

# 上标和下标
\( x^2 \) 和 \( x_i \)

# 求和
\( \sum_{i=1}^{n} x_i \)

# 积分
\( \int_a^b f(x) dx \)

# 极限
\( \lim_{x \to \infty} f(x) \)
```

### 希腊字母

```latex
\alpha, \beta, \gamma, \delta, \epsilon
\theta, \lambda, \mu, \pi, \sigma
\Gamma, \Delta, \Theta, \Lambda, \Sigma
```

### 矩阵

```latex
\[
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
\]

\[
\begin{bmatrix}
1 & 2 & 3 \\
4 & 5 & 6
\end{bmatrix}
\]
```

### 方程组

```latex
\[
\begin{cases}
x + y = 5 \\
2x - y = 1
\end{cases}
\]
```

### 微积分

```latex
# 导数
\( \frac{d}{dx}f(x) \) 或 \( f'(x) \)

# 偏导数
\( \frac{\partial f}{\partial x} \)

# 梯度
\( \nabla f \)

# 拉普拉斯算子
\( \nabla^2 f \) 或 \( \Delta f \)
```

### 物理公式

```latex
# 麦克斯韦方程组
\[ \nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0} \]
\[ \nabla \cdot \mathbf{B} = 0 \]
\[ \nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t} \]
\[ \nabla \times \mathbf{B} = \mu_0\mathbf{J} + \mu_0\varepsilon_0\frac{\partial \mathbf{E}}{\partial t} \]

# 薛定谔方程
\[ i\hbar\frac{\partial}{\partial t}\Psi = \hat{H}\Psi \]
```

## 🧪 测试公式渲染

打开 `test-math.html` 文件查看各种公式的渲染效果。

## 💡 使用技巧

### 1. 在聊天中使用

直接在对话中输入LaTeX公式，AI的回复也会自动渲染公式：

**你：** 请解释欧拉公式 \( e^{i\pi} + 1 = 0 \)

**AI：** 欧拉公式 \( e^{i\pi} + 1 = 0 \) 是数学中最美的公式之一...

### 2. 请求AI生成公式

**你：** 请用LaTeX格式写出麦克斯韦方程组

**AI：** 麦克斯韦方程组如下：
\[ \nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0} \]
...

### 3. 混合文本和公式

可以在同一段文字中混合使用文本和公式：

```
根据牛顿第二定律 \( F = ma \)，我们可以得出加速度 \( a = \frac{F}{m} \)。
```

## 🎨 样式说明

- 行内公式会自动适应文本大小
- 块级公式居中显示，有适当的上下边距
- 公式支持横向滚动（如果太长）
- 深色和浅色主题都有良好的显示效果

## ⚡ 性能优势

KaTeX相比MathJax的优势：
- ✅ 渲染速度快10倍以上
- ✅ 不会阻塞页面加载
- ✅ 支持服务器端渲染
- ✅ 文件体积更小

## 🔧 故障排除

### 公式不显示
1. 检查浏览器控制台是否有错误
2. 确认KaTeX库已正确加载
3. 检查公式语法是否正确

### 公式显示错误
1. 确认使用了正确的分隔符
2. 检查特殊字符是否需要转义
3. 参考KaTeX支持的函数列表

### 性能问题
- KaTeX已经很快，但如果有大量公式，可能需要一点时间
- 公式会在消息添加后立即渲染

## 📚 更多资源

- [KaTeX官方文档](https://katex.org/)
- [LaTeX数学符号大全](https://katex.org/docs/supported.html)
- [在线LaTeX编辑器](https://www.latexlive.com/)

## 🎯 实用示例

### 示例1：数学分析
```
请问如何证明 \( \lim_{n \to \infty} (1 + \frac{1}{n})^n = e \)？
```

### 示例2：线性代数
```
求解矩阵方程：
\[
\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}
\begin{pmatrix} x \\ y \end{pmatrix} =
\begin{pmatrix} 5 \\ 7 \end{pmatrix}
\]
```

### 示例3：微积分
```
计算积分 \( \int_0^1 x^2 dx \) 的值。
```

### 示例4：概率论
```
正态分布的概率密度函数为：
\[ f(x) = \frac{1}{\sigma\sqrt{2\pi}} e^{-\frac{(x-\mu)^2}{2\sigma^2}} \]
```

现在你可以在聊天中自由使用数学公式了！🎉