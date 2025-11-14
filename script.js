class AIChatApp {
    constructor() {
        this.apiKey = localStorage.getItem('gpt_api_key') || 'a5a2b748568b441faa220fc330a64a75.ovQ1K8Dysx1G2Z93';
        this.apiUrl = localStorage.getItem('gpt_api_url') || 'https://open.bigmodel.cn/api/paas/v4';
        this.temperature = parseFloat(localStorage.getItem('gpt_temperature')) || 0.7;
        this.maxTokens = parseInt(localStorage.getItem('gpt_max_tokens')) || 2048;
        this.currentModel = localStorage.getItem('gpt_model') || 'glm-4-air';
        // 默认不启用代理模式，让用户根据需要选择
        this.useProxyMode = localStorage.getItem('gpt_use_proxy') === 'true';
        
        this.chats = JSON.parse(localStorage.getItem('gpt_chats')) || [];
        this.currentChatId = localStorage.getItem('gpt_current_chat') || null;
        this.currentMessages = [];
        
        this.initializeElements();
        this.bindEvents();
        this.loadSettings();
        this.loadChatHistory();
        this.loadCurrentChat();
    }

    initializeElements() {
        // 主要元素
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.modelSelect = document.getElementById('modelSelect');
        
        // 侧边栏元素
        this.chatList = document.getElementById('chatList');
        this.newChatBtn = document.getElementById('newChatBtn');
        
        // 控制按钮
        this.clearBtn = document.getElementById('clearBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        
        // 模态框元素
        this.settingsModal = document.getElementById('settingsModal');
        this.apiKeyInput = document.getElementById('apiKeyInput');
        this.apiUrlInput = document.getElementById('apiUrlInput');
        this.temperatureSlider = document.getElementById('temperatureSlider');
        this.temperatureValue = document.getElementById('temperatureValue');
        this.maxTokensInput = document.getElementById('maxTokensInput');
        this.saveSettingsBtn = document.getElementById('saveSettingsBtn');
        this.testConnectionBtn = document.getElementById('testConnectionBtn');
        this.useProxyModeCheckbox = document.getElementById('useProxyMode');
    }

    bindEvents() {
        // 发送消息
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // 输入框自动调整高度
        this.messageInput.addEventListener('input', () => {
            this.autoResizeTextarea();
            this.updateCharCount();
        });

        // 快速操作按钮
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.autoResizeTextarea();
                this.updateCharCount();
                this.messageInput.focus();
            });
        });

        // 聊天管理
        this.newChatBtn.addEventListener('click', () => this.createNewChat());
        this.clearBtn.addEventListener('click', () => this.clearCurrentChat());
        this.exportBtn.addEventListener('click', () => this.exportChat());

        // 模型选择
        this.modelSelect.addEventListener('change', (e) => {
            this.currentModel = e.target.value;
            localStorage.setItem('gpt_model', this.currentModel);
            this.updateModelInfo();
        });

        // 设置模态框
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.settingsModal.querySelector('.close').addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.testConnectionBtn.addEventListener('click', () => this.testConnection());
        
        // 温度滑块
        this.temperatureSlider.addEventListener('input', (e) => {
            this.temperatureValue.textContent = e.target.value;
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });

        // API预设按钮
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const url = btn.getAttribute('data-url');
                this.apiUrlInput.value = url;
            });
        });
    }

    loadSettings() {
        this.modelSelect.value = this.currentModel;
        this.apiKeyInput.value = this.apiKey;
        this.apiUrlInput.value = this.apiUrl;
        this.temperatureSlider.value = this.temperature;
        this.temperatureValue.textContent = this.temperature;
        this.maxTokensInput.value = this.maxTokens;
        this.useProxyModeCheckbox.checked = this.useProxyMode;
        this.updateModelInfo();
    }

    updateModelInfo() {
        const modelInfo = document.querySelector('.model-info');
        if (modelInfo) {
            const modelName = this.currentModel.toUpperCase();
            modelInfo.textContent = `当前模型: ${modelName}`;
        }
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    updateCharCount() {
        const charCount = document.querySelector('.char-count');
        const length = this.messageInput.value.length;
        charCount.textContent = `${length} / 4000`;
        
        if (length > 4000) {
            charCount.style.color = '#dc3545';
        } else if (length > 3500) {
            charCount.style.color = '#ffc107';
        } else {
            charCount.style.color = '#6c757d';
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || message.length > 4000) return;

        if (!this.apiKey) {
            this.showError('请先在设置中配置 API 密钥');
            this.openSettings();
            return;
        }

        if (!this.apiUrl) {
            this.showError('请先在设置中配置 API 地址');
            this.openSettings();
            return;
        }

        // 如果没有当前聊天，创建新的
        if (!this.currentChatId) {
            this.createNewChat();
        }

        // 添加用户消息
        this.addMessage('user', message);
        this.messageInput.value = '';
        this.autoResizeTextarea();
        this.updateCharCount();

        // 显示输入状态
        this.showTypingIndicator();
        this.sendBtn.disabled = true;

        try {
            const response = await this.callGPTAPI(message);
            this.hideTypingIndicator();
            this.addMessage('assistant', response, true); // 启用打字机效果
            this.saveCurrentChat();
        } catch (error) {
            this.hideTypingIndicator();
            
            // 根据错误类型提供具体建议
            let suggestions = [];
            const errorMsg = error.message.toLowerCase();
            
            if (errorMsg.includes('cors') || errorMsg.includes('跨域')) {
                suggestions = [
                    '启用"使用代理模式"（在设置中勾选）',
                    '确保代理服务器正在运行（运行 start-proxy.bat）',
                    '或尝试使用支持CORS的API服务'
                ];
            } else if (errorMsg.includes('unauthorized') || errorMsg.includes('401')) {
                suggestions = [
                    '检查API密钥是否正确',
                    '确认API密钥未过期',
                    '检查账户余额是否充足'
                ];
            } else if (errorMsg.includes('network') || errorMsg.includes('fetch')) {
                suggestions = [
                    '检查网络连接是否正常',
                    '确认API地址是否正确',
                    '尝试启用代理模式',
                    '运行诊断工具：node diagnose.js'
                ];
            } else if (errorMsg.includes('timeout') || errorMsg.includes('超时')) {
                suggestions = [
                    '检查网络连接速度',
                    '尝试使用更快的模型',
                    '增加超时时间设置'
                ];
            } else {
                suggestions = [
                    '查看浏览器控制台（F12）获取详细错误',
                    '运行诊断工具：node diagnose.js',
                    '查看相关配置文档'
                ];
            }
            
            this.showError(error.message, suggestions);
        } finally {
            this.sendBtn.disabled = false;
        }
    }

    // 检测API类型
    detectApiType(apiUrl) {
        if (apiUrl.includes('bigmodel.cn')) {
            return 'zhipu';
        }
        return 'openai';
    }

    // 格式化API地址
    formatApiUrl(baseUrl) {
        if (!baseUrl) return '';
        
        // 移除末尾的斜杠
        baseUrl = baseUrl.replace(/\/+$/, '');
        
        // 智谱AI的地址不需要添加/v1
        if (this.detectApiType(baseUrl) === 'zhipu') {
            return baseUrl;
        }
        
        // OpenAI格式：如果不以/v1结尾，添加/v1
        if (!baseUrl.endsWith('/v1') && !baseUrl.endsWith('/v4')) {
            baseUrl += '/v1';
        }
        
        return baseUrl;
    }

    // 获取特定服务的请求头
    getApiHeaders(apiKey, apiUrl) {
        // 浏览器fetch API只能设置安全的请求头
        // User-Agent, Referer等会被浏览器自动设置，不能手动覆盖
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'Accept': 'application/json'
        };

        // 智谱AI可能需要额外的头部
        if (apiUrl.includes('bigmodel.cn')) {
            // 智谱AI使用标准Bearer认证，不需要额外头部
            console.log('使用智谱AI标准请求头');
        }

        return headers;
    }

    async callGPTAPI(message) {
        const messages = [
            ...this.currentMessages,
            { role: 'user', content: message }
        ];

        let endpoint, headers, requestBody;
        const apiType = this.detectApiType(this.apiUrl);
        
        if (this.useProxyMode) {
            // 代理模式：使用本地代理服务器
            endpoint = 'http://localhost:3001/api/chat/completions';
            headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
                'Accept': 'application/json'
            };
            console.log('使用代理模式调用API:', endpoint);
        } else {
            // 直接模式：直接调用API
            const formattedApiUrl = this.formatApiUrl(this.apiUrl);
            endpoint = `${formattedApiUrl}/chat/completions`;
            headers = this.getApiHeaders(this.apiKey, this.apiUrl);
            console.log('直接调用API:', endpoint, '类型:', apiType);
        }

        // 根据API类型构建请求体
        if (apiType === 'zhipu') {
            // 智谱AI格式
            requestBody = {
                model: this.currentModel,
                messages: messages,
                temperature: this.temperature,
                max_tokens: this.maxTokens,
                stream: false,
                top_p: 0.7
            };
        } else {
            // OpenAI格式
            requestBody = {
                model: this.currentModel,
                messages: messages,
                temperature: this.temperature,
                max_tokens: this.maxTokens,
                stream: false
            };
        }

        try {
            console.log('请求头:', headers);
            console.log('请求体:', requestBody);
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(requestBody),
                mode: 'cors',
                credentials: 'omit'
            });

            console.log('响应状态:', response.status, response.statusText);

            // 检查响应类型
            const contentType = response.headers.get('content-type');
            console.log('响应类型:', contentType);
            
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await response.text();
                console.error('非JSON响应:', textResponse);
                throw new Error(`API 返回了非JSON格式的响应。\n响应内容: ${textResponse.substring(0, 200)}...`);
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API错误响应:', errorData);
                
                let errorMessage = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
                
                // 针对特定错误提供解决建议
                if (errorMessage.includes('unauthorized client')) {
                    errorMessage += '\n\n可能的解决方案：\n1. 检查API密钥是否正确\n2. 该服务可能需要白名单或特殊认证\n3. 尝试联系服务提供商获取正确的接入方式\n4. 检查是否需要在Discord等平台进行认证';
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();
            console.log('API响应数据:', data);
            
            // 检查响应格式（兼容OpenAI和智谱AI）
            if (!data.choices || !data.choices[0]) {
                console.error('API响应格式异常:', data);
                throw new Error('API 响应格式不正确');
            }

            // 提取消息内容（兼容不同格式）
            const choice = data.choices[0];
            let content;
            
            if (choice.message && choice.message.content) {
                // OpenAI 和智谱AI 标准格式
                content = choice.message.content;
            } else if (choice.text) {
                // 某些API的备用格式
                content = choice.text;
            } else {
                console.error('无法提取消息内容:', choice);
                throw new Error('无法从响应中提取消息内容');
            }

            return content;
        } catch (error) {
            console.error('API调用错误:', error);
            
            // 如果是网络错误，提供更友好的提示
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error(`网络连接失败，请检查：\n1. API地址是否正确: ${endpoint}\n2. 网络连接是否正常\n3. 是否存在CORS跨域限制`);
            }
            
            throw error;
        }
    }

    // 格式化消息内容，支持换行和基本格式
    formatMessageContent(content) {
        // 转义HTML特殊字符
        const escapeHtml = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };
        
        // 保护数学公式不被转义
        const mathBlocks = [];
        let processedContent = content;
        
        // 提取并保护块级公式 \[ ... \] 和 $$ ... $$
        processedContent = processedContent.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, (match) => {
            const placeholder = `__MATH_BLOCK_${mathBlocks.length}__`;
            mathBlocks.push(match);
            return placeholder;
        });
        
        // 提取并保护行内公式 \( ... \) 和 $ ... $
        processedContent = processedContent.replace(/\\\(([\s\S]*?)\\\)|\$([^\$\n]+?)\$/g, (match) => {
            const placeholder = `__MATH_INLINE_${mathBlocks.length}__`;
            mathBlocks.push(match);
            return placeholder;
        });
        
        // 转义HTML
        processedContent = escapeHtml(processedContent);
        
        // 恢复数学公式
        mathBlocks.forEach((math, index) => {
            const blockPlaceholder = `__MATH_BLOCK_${index}__`;
            const inlinePlaceholder = `__MATH_INLINE_${index}__`;
            processedContent = processedContent.replace(blockPlaceholder, math);
            processedContent = processedContent.replace(inlinePlaceholder, math);
        });
        
        // 处理换行
        processedContent = processedContent.replace(/\n/g, '<br>');
        
        // 处理代码块
        processedContent = processedContent.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang || 'text'}">${code.trim()}</code></pre>`;
        });
        
        // 处理行内代码
        processedContent = processedContent.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        return processedContent;
    }

    // 渲染数学公式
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
                    {left: '$', right: '$', display: true},
                    {left: '\\[', right: '\\]', display: true},
                    {left: ',
                        {left: '$', right: '$', display: false},
                        {left: '\\(', right: '\\)', display: false}
                    ],
                    throwOnError: false,
                    errorColor: '#cc0000'
                });
            } catch (e) {
                console.error('数学公式渲染失败:', e);
            }
        }
    }

    addMessage(role, content, useTypingEffect = false) {
        // 隐藏欢迎消息
        const welcomeMessage = document.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = role === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(avatar);
        const contentWrapper = document.createElement('div');
        contentWrapper.appendChild(messageContent);
        contentWrapper.appendChild(messageTime);
        messageDiv.appendChild(contentWrapper);
        
        this.chatMessages.appendChild(messageDiv);
        
        // 如果是AI回复且启用打字机效果
        if (role === 'assistant' && useTypingEffect) {
            this.typewriterEffect(messageContent, content);
        } else {
            // 直接显示内容
            messageContent.innerHTML = this.formatMessageContent(content);
            this.renderMath(messageContent);
        }
        
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        // 添加到当前消息列表
        this.currentMessages.push({ role, content });
        
        return messageContent;
    }

    // 打字机效果
    async typewriterEffect(element, content) {
        const formattedContent = this.formatMessageContent(content);
        element.innerHTML = '';
        
        // 创建一个临时div来解析HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = formattedContent;
        
        // 逐字符添加内容
        let currentText = '';
        const speed = 20; // 每个字符的延迟（毫秒）
        
        for (let i = 0; i < formattedContent.length; i++) {
            currentText += formattedContent[i];
            element.innerHTML = currentText;
            
            // 每隔一段时间渲染一次数学公式
            if (i % 50 === 0 || i === formattedContent.length - 1) {
                this.renderMath(element);
            }
            
            // 滚动到底部
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
            
            // 延迟
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        
        // 最后再渲染一次确保所有公式都正确显示
        this.renderMath(element);
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatMessages.appendChild(typingDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showError(message, suggestions = []) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message assistant';
        
        let suggestionsHtml = '';
        if (suggestions.length > 0) {
            suggestionsHtml = '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #f5c6cb;"><strong>💡 解决建议：</strong><ul style="margin: 5px 0; padding-left: 20px;">';
            suggestions.forEach(s => {
                suggestionsHtml += `<li style="margin: 3px 0;">${s}</li>`;
            });
            suggestionsHtml += '</ul></div>';
        }
        
        errorDiv.innerHTML = `
            <div class="message-avatar" style="background: #dc3545;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div>
                <div class="message-content" style="background: #f8d7da; color: #721c24; border-color: #f5c6cb; white-space: pre-wrap;">
                    <strong>❌ 错误：</strong>${message}${suggestionsHtml}
                </div>
                <div class="message-time">${new Date().toLocaleTimeString()}</div>
            </div>
        `;
        this.chatMessages.appendChild(errorDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    createNewChat() {
        const chatId = Date.now().toString();
        const newChat = {
            id: chatId,
            title: '新对话',
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.chats.unshift(newChat);
        this.currentChatId = chatId;
        this.currentMessages = [];
        
        this.clearChatDisplay();
        this.updateChatHistory();
        this.saveChats();
        
        localStorage.setItem('gpt_current_chat', chatId);
    }

    clearChatDisplay() {
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-content">
                    <i class="fas fa-robot welcome-icon"></i>
                    <h3>欢迎使用 GPT-5 AI 助手</h3>
                    <p>我可以帮助您进行对话、回答问题、创作内容等。请在下方输入您的问题开始对话。</p>
                    
                    <div class="quick-actions">
                        <button class="quick-btn" data-prompt="帮我写一篇关于人工智能的文章">
                            <i class="fas fa-pen"></i> 写作助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我分析这段代码的问题">
                            <i class="fas fa-code"></i> 代码分析
                        </button>
                        <button class="quick-btn" data-prompt="帮我翻译以下内容">
                            <i class="fas fa-language"></i> 翻译助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我制定一个学习计划">
                            <i class="fas fa-graduation-cap"></i> 学习规划
                        </button>
                    </div>
                </div>
            </div>
        `;

        // 重新绑定快速操作按钮事件
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.autoResizeTextarea();
                this.updateCharCount();
                this.messageInput.focus();
            });
        });
    }

    loadChatHistory() {
        this.updateChatHistory();
    }

    updateChatHistory() {
        this.chatList.innerHTML = '';
        
        this.chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = `chat-item ${chat.id === this.currentChatId ? 'active' : ''}`;
            
            const title = chat.title || '新对话';
            const preview = chat.messages.length > 0 
                ? chat.messages[chat.messages.length - 1].content.substring(0, 50) + '...'
                : '暂无消息';
            
            chatItem.innerHTML = `
                <div class="chat-title">${title}</div>
                <div class="chat-preview">${preview}</div>
            `;
            
            chatItem.addEventListener('click', () => this.loadChat(chat.id));
            this.chatList.appendChild(chatItem);
        });
    }

    loadChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;

        this.currentChatId = chatId;
        this.currentMessages = [...chat.messages];
        
        this.clearChatDisplay();
        
        // 重新显示消息
        chat.messages.forEach(msg => {
            this.addMessage(msg.role, msg.content);
        });

        this.updateChatHistory();
        localStorage.setItem('gpt_current_chat', chatId);
    }

    loadCurrentChat() {
        if (this.currentChatId) {
            this.loadChat(this.currentChatId);
        }
    }

    saveCurrentChat() {
        if (!this.currentChatId) return;

        const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
        if (chatIndex === -1) return;

        const chat = this.chats[chatIndex];
        chat.messages = [...this.currentMessages];
        chat.updatedAt = new Date().toISOString();
        
        // 更新标题（使用第一条用户消息的前20个字符）
        if (chat.messages.length > 0 && chat.title === '新对话') {
            const firstUserMessage = chat.messages.find(m => m.role === 'user');
            if (firstUserMessage) {
                chat.title = firstUserMessage.content.substring(0, 20) + '...';
            }
        }

        this.saveChats();
        this.updateChatHistory();
    }

    saveChats() {
        localStorage.setItem('gpt_chats', JSON.stringify(this.chats));
    }

    clearCurrentChat() {
        if (!this.currentChatId) return;
        
        if (confirm('确定要清空当前对话吗？')) {
            this.currentMessages = [];
            this.clearChatDisplay();
            
            const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
            if (chatIndex !== -1) {
                this.chats[chatIndex].messages = [];
                this.saveChats();
                this.updateChatHistory();
            }
        }
    }

    exportChat() {
        if (!this.currentChatId || this.currentMessages.length === 0) {
            alert('当前没有可导出的对话');
            return;
        }

        const chat = this.chats.find(c => c.id === this.currentChatId);
        const chatData = {
            title: chat?.title || '对话记录',
            exportTime: new Date().toISOString(),
            messages: this.currentMessages
        };

        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `chat_${this.currentChatId}.json`;
        link.click();
    }

    openSettings() {
        this.settingsModal.style.display = 'block';
    }

    closeSettings() {
        this.settingsModal.style.display = 'none';
    }

    saveSettings() {
        this.apiKey = this.apiKeyInput.value.trim();
        this.apiUrl = this.apiUrlInput.value.trim();
        this.temperature = parseFloat(this.temperatureSlider.value);
        this.maxTokens = parseInt(this.maxTokensInput.value);
        this.useProxyMode = this.useProxyModeCheckbox.checked;

        // 保存到本地存储
        localStorage.setItem('gpt_api_key', this.apiKey);
        localStorage.setItem('gpt_api_url', this.apiUrl);
        localStorage.setItem('gpt_temperature', this.temperature);
        localStorage.setItem('gpt_max_tokens', this.maxTokens);
        localStorage.setItem('gpt_use_proxy', this.useProxyMode);

        this.closeSettings();
        
        // 显示保存成功提示
        const originalText = this.saveSettingsBtn.textContent;
        this.saveSettingsBtn.textContent = '已保存';
        this.saveSettingsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveSettingsBtn.textContent = originalText;
            this.saveSettingsBtn.style.background = '';
        }, 2000);
    }

    async testConnection() {
        const apiKey = this.apiKeyInput.value.trim();
        const apiUrl = this.apiUrlInput.value.trim();
        const useProxy = this.useProxyModeCheckbox.checked;

        if (!apiKey || (!apiUrl && !useProxy)) {
            alert('请先填写 API 密钥和地址');
            return;
        }

        const originalText = this.testConnectionBtn.textContent;
        this.testConnectionBtn.textContent = '测试中...';
        this.testConnectionBtn.disabled = true;

        let endpoint, headers;
        
        if (useProxy) {
            // 代理模式测试
            endpoint = 'http://localhost:3001/api/chat/completions';
            headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'Accept': 'application/json'
            };
            console.log('测试代理连接到:', endpoint);
        } else {
            // 直接模式测试
            const formattedApiUrl = this.formatApiUrl(apiUrl);
            endpoint = `${formattedApiUrl}/chat/completions`;
            headers = this.getApiHeaders(apiKey, apiUrl);
            console.log('测试直接连接到:', endpoint);
        }

        try {
            console.log('测试请求头:', headers);
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    model: this.currentModel,
                    messages: [{ role: 'user', content: 'Hello' }],
                    max_tokens: 10
                }),
                mode: 'cors',
                credentials: 'omit'
            });

            console.log('测试响应状态:', response.status, response.statusText);

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await response.text();
                console.error('测试连接 - 非JSON响应:', textResponse);
                throw new Error(`API 返回了非JSON格式的响应\n请求地址: ${endpoint}\n响应内容: ${textResponse.substring(0, 200)}...`);
            }

            if (response.ok) {
                const data = await response.json();
                console.log('测试成功，响应数据:', data);
                
                this.testConnectionBtn.textContent = '连接成功 ✓';
                this.testConnectionBtn.style.background = '#28a745';
                setTimeout(() => {
                    this.testConnectionBtn.textContent = originalText;
                    this.testConnectionBtn.style.background = '';
                    this.testConnectionBtn.disabled = false;
                }, 3000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('测试失败，错误数据:', errorData);
                
                let errorMessage = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
                
                // 针对特定错误提供解决建议
                if (errorMessage.includes('unauthorized client')) {
                    errorMessage += '\n\n可能的解决方案：\n1. 检查API密钥是否正确\n2. 该服务可能需要白名单或特殊认证\n3. 尝试联系服务提供商获取正确的接入方式\n4. 检查是否需要在Discord等平台进行认证';
                }
                
                throw new Error(errorMessage);
            }
        } catch (error) {
            console.error('连接测试失败:', error);
            this.testConnectionBtn.textContent = '连接失败 ✗';
            this.testConnectionBtn.style.background = '#dc3545';
            
            // 显示详细错误信息
            let errorMessage = `连接测试失败：\n请求地址: ${endpoint}\n\n`;
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                errorMessage += '网络连接失败，可能的原因：\n1. API地址不正确\n2. 网络连接问题\n3. CORS跨域限制\n4. 服务器不可达';
            } else {
                errorMessage += `错误详情: ${error.message}`;
            }
            
            alert(errorMessage);
            
            setTimeout(() => {
                this.testConnectionBtn.textContent = originalText;
                this.testConnectionBtn.style.background = '';
                this.testConnectionBtn.disabled = false;
            }, 3000);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new AIChatApp();
});, right: ',
                        {left: '$', right: '$', display: false},
                        {left: '\\(', right: '\\)', display: false}
                    ],
                    throwOnError: false,
                    errorColor: '#cc0000'
                });
            } catch (e) {
                console.error('数学公式渲染失败:', e);
            }
        }
    }

    addMessage(role, content, useTypingEffect = false) {
        // 隐藏欢迎消息
        const welcomeMessage = document.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = role === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(avatar);
        const contentWrapper = document.createElement('div');
        contentWrapper.appendChild(messageContent);
        contentWrapper.appendChild(messageTime);
        messageDiv.appendChild(contentWrapper);
        
        this.chatMessages.appendChild(messageDiv);
        
        // 如果是AI回复且启用打字机效果
        if (role === 'assistant' && useTypingEffect) {
            this.typewriterEffect(messageContent, content);
        } else {
            // 直接显示内容
            messageContent.innerHTML = this.formatMessageContent(content);
            this.renderMath(messageContent);
        }
        
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        // 添加到当前消息列表
        this.currentMessages.push({ role, content });
        
        return messageContent;
    }

    // 打字机效果
    async typewriterEffect(element, content) {
        const formattedContent = this.formatMessageContent(content);
        element.innerHTML = '';
        
        // 创建一个临时div来解析HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = formattedContent;
        
        // 逐字符添加内容
        let currentText = '';
        const speed = 20; // 每个字符的延迟（毫秒）
        
        for (let i = 0; i < formattedContent.length; i++) {
            currentText += formattedContent[i];
            element.innerHTML = currentText;
            
            // 每隔一段时间渲染一次数学公式
            if (i % 50 === 0 || i === formattedContent.length - 1) {
                this.renderMath(element);
            }
            
            // 滚动到底部
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
            
            // 延迟
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        
        // 最后再渲染一次确保所有公式都正确显示
        this.renderMath(element);
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatMessages.appendChild(typingDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showError(message, suggestions = []) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message assistant';
        
        let suggestionsHtml = '';
        if (suggestions.length > 0) {
            suggestionsHtml = '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #f5c6cb;"><strong>💡 解决建议：</strong><ul style="margin: 5px 0; padding-left: 20px;">';
            suggestions.forEach(s => {
                suggestionsHtml += `<li style="margin: 3px 0;">${s}</li>`;
            });
            suggestionsHtml += '</ul></div>';
        }
        
        errorDiv.innerHTML = `
            <div class="message-avatar" style="background: #dc3545;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div>
                <div class="message-content" style="background: #f8d7da; color: #721c24; border-color: #f5c6cb; white-space: pre-wrap;">
                    <strong>❌ 错误：</strong>${message}${suggestionsHtml}
                </div>
                <div class="message-time">${new Date().toLocaleTimeString()}</div>
            </div>
        `;
        this.chatMessages.appendChild(errorDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    createNewChat() {
        const chatId = Date.now().toString();
        const newChat = {
            id: chatId,
            title: '新对话',
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.chats.unshift(newChat);
        this.currentChatId = chatId;
        this.currentMessages = [];
        
        this.clearChatDisplay();
        this.updateChatHistory();
        this.saveChats();
        
        localStorage.setItem('gpt_current_chat', chatId);
    }

    clearChatDisplay() {
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-content">
                    <i class="fas fa-robot welcome-icon"></i>
                    <h3>欢迎使用 GPT-5 AI 助手</h3>
                    <p>我可以帮助您进行对话、回答问题、创作内容等。请在下方输入您的问题开始对话。</p>
                    
                    <div class="quick-actions">
                        <button class="quick-btn" data-prompt="帮我写一篇关于人工智能的文章">
                            <i class="fas fa-pen"></i> 写作助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我分析这段代码的问题">
                            <i class="fas fa-code"></i> 代码分析
                        </button>
                        <button class="quick-btn" data-prompt="帮我翻译以下内容">
                            <i class="fas fa-language"></i> 翻译助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我制定一个学习计划">
                            <i class="fas fa-graduation-cap"></i> 学习规划
                        </button>
                    </div>
                </div>
            </div>
        `;

        // 重新绑定快速操作按钮事件
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.autoResizeTextarea();
                this.updateCharCount();
                this.messageInput.focus();
            });
        });
    }

    loadChatHistory() {
        this.updateChatHistory();
    }

    updateChatHistory() {
        this.chatList.innerHTML = '';
        
        this.chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = `chat-item ${chat.id === this.currentChatId ? 'active' : ''}`;
            
            const title = chat.title || '新对话';
            const preview = chat.messages.length > 0 
                ? chat.messages[chat.messages.length - 1].content.substring(0, 50) + '...'
                : '暂无消息';
            
            chatItem.innerHTML = `
                <div class="chat-title">${title}</div>
                <div class="chat-preview">${preview}</div>
            `;
            
            chatItem.addEventListener('click', () => this.loadChat(chat.id));
            this.chatList.appendChild(chatItem);
        });
    }

    loadChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;

        this.currentChatId = chatId;
        this.currentMessages = [...chat.messages];
        
        this.clearChatDisplay();
        
        // 重新显示消息
        chat.messages.forEach(msg => {
            this.addMessage(msg.role, msg.content);
        });

        this.updateChatHistory();
        localStorage.setItem('gpt_current_chat', chatId);
    }

    loadCurrentChat() {
        if (this.currentChatId) {
            this.loadChat(this.currentChatId);
        }
    }

    saveCurrentChat() {
        if (!this.currentChatId) return;

        const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
        if (chatIndex === -1) return;

        const chat = this.chats[chatIndex];
        chat.messages = [...this.currentMessages];
        chat.updatedAt = new Date().toISOString();
        
        // 更新标题（使用第一条用户消息的前20个字符）
        if (chat.messages.length > 0 && chat.title === '新对话') {
            const firstUserMessage = chat.messages.find(m => m.role === 'user');
            if (firstUserMessage) {
                chat.title = firstUserMessage.content.substring(0, 20) + '...';
            }
        }

        this.saveChats();
        this.updateChatHistory();
    }

    saveChats() {
        localStorage.setItem('gpt_chats', JSON.stringify(this.chats));
    }

    clearCurrentChat() {
        if (!this.currentChatId) return;
        
        if (confirm('确定要清空当前对话吗？')) {
            this.currentMessages = [];
            this.clearChatDisplay();
            
            const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
            if (chatIndex !== -1) {
                this.chats[chatIndex].messages = [];
                this.saveChats();
                this.updateChatHistory();
            }
        }
    }

    exportChat() {
        if (!this.currentChatId || this.currentMessages.length === 0) {
            alert('当前没有可导出的对话');
            return;
        }

        const chat = this.chats.find(c => c.id === this.currentChatId);
        const chatData = {
            title: chat?.title || '对话记录',
            exportTime: new Date().toISOString(),
            messages: this.currentMessages
        };

        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `chat_${this.currentChatId}.json`;
        link.click();
    }

    openSettings() {
        this.settingsModal.style.display = 'block';
    }

    closeSettings() {
        this.settingsModal.style.display = 'none';
    }

    saveSettings() {
        this.apiKey = this.apiKeyInput.value.trim();
        this.apiUrl = this.apiUrlInput.value.trim();
        this.temperature = parseFloat(this.temperatureSlider.value);
        this.maxTokens = parseInt(this.maxTokensInput.value);
        this.useProxyMode = this.useProxyModeCheckbox.checked;

        // 保存到本地存储
        localStorage.setItem('gpt_api_key', this.apiKey);
        localStorage.setItem('gpt_api_url', this.apiUrl);
        localStorage.setItem('gpt_temperature', this.temperature);
        localStorage.setItem('gpt_max_tokens', this.maxTokens);
        localStorage.setItem('gpt_use_proxy', this.useProxyMode);

        this.closeSettings();
        
        // 显示保存成功提示
        const originalText = this.saveSettingsBtn.textContent;
        this.saveSettingsBtn.textContent = '已保存';
        this.saveSettingsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveSettingsBtn.textContent = originalText;
            this.saveSettingsBtn.style.background = '';
        }, 2000);
    }

    async testConnection() {
        const apiKey = this.apiKeyInput.value.trim();
        const apiUrl = this.apiUrlInput.value.trim();
        const useProxy = this.useProxyModeCheckbox.checked;

        if (!apiKey || (!apiUrl && !useProxy)) {
            alert('请先填写 API 密钥和地址');
            return;
        }

        const originalText = this.testConnectionBtn.textContent;
        this.testConnectionBtn.textContent = '测试中...';
        this.testConnectionBtn.disabled = true;

        let endpoint, headers;
        
        if (useProxy) {
            // 代理模式测试
            endpoint = 'http://localhost:3001/api/chat/completions';
            headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'Accept': 'application/json'
            };
            console.log('测试代理连接到:', endpoint);
        } else {
            // 直接模式测试
            const formattedApiUrl = this.formatApiUrl(apiUrl);
            endpoint = `${formattedApiUrl}/chat/completions`;
            headers = this.getApiHeaders(apiKey, apiUrl);
            console.log('测试直接连接到:', endpoint);
        }

        try {
            console.log('测试请求头:', headers);
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    model: this.currentModel,
                    messages: [{ role: 'user', content: 'Hello' }],
                    max_tokens: 10
                }),
                mode: 'cors',
                credentials: 'omit'
            });

            console.log('测试响应状态:', response.status, response.statusText);

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await response.text();
                console.error('测试连接 - 非JSON响应:', textResponse);
                throw new Error(`API 返回了非JSON格式的响应\n请求地址: ${endpoint}\n响应内容: ${textResponse.substring(0, 200)}...`);
            }

            if (response.ok) {
                const data = await response.json();
                console.log('测试成功，响应数据:', data);
                
                this.testConnectionBtn.textContent = '连接成功 ✓';
                this.testConnectionBtn.style.background = '#28a745';
                setTimeout(() => {
                    this.testConnectionBtn.textContent = originalText;
                    this.testConnectionBtn.style.background = '';
                    this.testConnectionBtn.disabled = false;
                }, 3000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('测试失败，错误数据:', errorData);
                
                let errorMessage = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
                
                // 针对特定错误提供解决建议
                if (errorMessage.includes('unauthorized client')) {
                    errorMessage += '\n\n可能的解决方案：\n1. 检查API密钥是否正确\n2. 该服务可能需要白名单或特殊认证\n3. 尝试联系服务提供商获取正确的接入方式\n4. 检查是否需要在Discord等平台进行认证';
                }
                
                throw new Error(errorMessage);
            }
        } catch (error) {
            console.error('连接测试失败:', error);
            this.testConnectionBtn.textContent = '连接失败 ✗';
            this.testConnectionBtn.style.background = '#dc3545';
            
            // 显示详细错误信息
            let errorMessage = `连接测试失败：\n请求地址: ${endpoint}\n\n`;
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                errorMessage += '网络连接失败，可能的原因：\n1. API地址不正确\n2. 网络连接问题\n3. CORS跨域限制\n4. 服务器不可达';
            } else {
                errorMessage += `错误详情: ${error.message}`;
            }
            
            alert(errorMessage);
            
            setTimeout(() => {
                this.testConnectionBtn.textContent = originalText;
                this.testConnectionBtn.style.background = '';
                this.testConnectionBtn.disabled = false;
            }, 3000);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new AIChatApp();
});, display: false},
                    {left: '\\(', right: '\\)', display: false}
                ],
                throwOnError: false,
                errorColor: '#cc0000',
                strict: false
            });
            console.log('数学公式渲染完成');
        } catch (e) {
            console.error('数学公式渲染失败:', e);
        }
    },
                        {left: '$', right: '$', display: false},
                        {left: '\\(', right: '\\)', display: false}
                    ],
                    throwOnError: false,
                    errorColor: '#cc0000'
                });
            } catch (e) {
                console.error('数学公式渲染失败:', e);
            }
        }
    }

    addMessage(role, content, useTypingEffect = false) {
        // 隐藏欢迎消息
        const welcomeMessage = document.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = role === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(avatar);
        const contentWrapper = document.createElement('div');
        contentWrapper.appendChild(messageContent);
        contentWrapper.appendChild(messageTime);
        messageDiv.appendChild(contentWrapper);
        
        this.chatMessages.appendChild(messageDiv);
        
        // 如果是AI回复且启用打字机效果
        if (role === 'assistant' && useTypingEffect) {
            this.typewriterEffect(messageContent, content);
        } else {
            // 直接显示内容
            messageContent.innerHTML = this.formatMessageContent(content);
            this.renderMath(messageContent);
        }
        
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        // 添加到当前消息列表
        this.currentMessages.push({ role, content });
        
        return messageContent;
    }

    // 打字机效果
    async typewriterEffect(element, content) {
        const formattedContent = this.formatMessageContent(content);
        element.innerHTML = '';
        
        // 创建一个临时div来解析HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = formattedContent;
        
        // 逐字符添加内容
        let currentText = '';
        const speed = 20; // 每个字符的延迟（毫秒）
        
        for (let i = 0; i < formattedContent.length; i++) {
            currentText += formattedContent[i];
            element.innerHTML = currentText;
            
            // 每隔一段时间渲染一次数学公式
            if (i % 50 === 0 || i === formattedContent.length - 1) {
                this.renderMath(element);
            }
            
            // 滚动到底部
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
            
            // 延迟
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        
        // 最后再渲染一次确保所有公式都正确显示
        this.renderMath(element);
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatMessages.appendChild(typingDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showError(message, suggestions = []) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message assistant';
        
        let suggestionsHtml = '';
        if (suggestions.length > 0) {
            suggestionsHtml = '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #f5c6cb;"><strong>💡 解决建议：</strong><ul style="margin: 5px 0; padding-left: 20px;">';
            suggestions.forEach(s => {
                suggestionsHtml += `<li style="margin: 3px 0;">${s}</li>`;
            });
            suggestionsHtml += '</ul></div>';
        }
        
        errorDiv.innerHTML = `
            <div class="message-avatar" style="background: #dc3545;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div>
                <div class="message-content" style="background: #f8d7da; color: #721c24; border-color: #f5c6cb; white-space: pre-wrap;">
                    <strong>❌ 错误：</strong>${message}${suggestionsHtml}
                </div>
                <div class="message-time">${new Date().toLocaleTimeString()}</div>
            </div>
        `;
        this.chatMessages.appendChild(errorDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    createNewChat() {
        const chatId = Date.now().toString();
        const newChat = {
            id: chatId,
            title: '新对话',
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.chats.unshift(newChat);
        this.currentChatId = chatId;
        this.currentMessages = [];
        
        this.clearChatDisplay();
        this.updateChatHistory();
        this.saveChats();
        
        localStorage.setItem('gpt_current_chat', chatId);
    }

    clearChatDisplay() {
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-content">
                    <i class="fas fa-robot welcome-icon"></i>
                    <h3>欢迎使用 GPT-5 AI 助手</h3>
                    <p>我可以帮助您进行对话、回答问题、创作内容等。请在下方输入您的问题开始对话。</p>
                    
                    <div class="quick-actions">
                        <button class="quick-btn" data-prompt="帮我写一篇关于人工智能的文章">
                            <i class="fas fa-pen"></i> 写作助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我分析这段代码的问题">
                            <i class="fas fa-code"></i> 代码分析
                        </button>
                        <button class="quick-btn" data-prompt="帮我翻译以下内容">
                            <i class="fas fa-language"></i> 翻译助手
                        </button>
                        <button class="quick-btn" data-prompt="帮我制定一个学习计划">
                            <i class="fas fa-graduation-cap"></i> 学习规划
                        </button>
                    </div>
                </div>
            </div>
        `;

        // 重新绑定快速操作按钮事件
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.autoResizeTextarea();
                this.updateCharCount();
                this.messageInput.focus();
            });
        });
    }

    loadChatHistory() {
        this.updateChatHistory();
    }

    updateChatHistory() {
        this.chatList.innerHTML = '';
        
        this.chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = `chat-item ${chat.id === this.currentChatId ? 'active' : ''}`;
            
            const title = chat.title || '新对话';
            const preview = chat.messages.length > 0 
                ? chat.messages[chat.messages.length - 1].content.substring(0, 50) + '...'
                : '暂无消息';
            
            chatItem.innerHTML = `
                <div class="chat-title">${title}</div>
                <div class="chat-preview">${preview}</div>
            `;
            
            chatItem.addEventListener('click', () => this.loadChat(chat.id));
            this.chatList.appendChild(chatItem);
        });
    }

    loadChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;

        this.currentChatId = chatId;
        this.currentMessages = [...chat.messages];
        
        this.clearChatDisplay();
        
        // 重新显示消息
        chat.messages.forEach(msg => {
            this.addMessage(msg.role, msg.content);
        });

        this.updateChatHistory();
        localStorage.setItem('gpt_current_chat', chatId);
    }

    loadCurrentChat() {
        if (this.currentChatId) {
            this.loadChat(this.currentChatId);
        }
    }

    saveCurrentChat() {
        if (!this.currentChatId) return;

        const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
        if (chatIndex === -1) return;

        const chat = this.chats[chatIndex];
        chat.messages = [...this.currentMessages];
        chat.updatedAt = new Date().toISOString();
        
        // 更新标题（使用第一条用户消息的前20个字符）
        if (chat.messages.length > 0 && chat.title === '新对话') {
            const firstUserMessage = chat.messages.find(m => m.role === 'user');
            if (firstUserMessage) {
                chat.title = firstUserMessage.content.substring(0, 20) + '...';
            }
        }

        this.saveChats();
        this.updateChatHistory();
    }

    saveChats() {
        localStorage.setItem('gpt_chats', JSON.stringify(this.chats));
    }

    clearCurrentChat() {
        if (!this.currentChatId) return;
        
        if (confirm('确定要清空当前对话吗？')) {
            this.currentMessages = [];
            this.clearChatDisplay();
            
            const chatIndex = this.chats.findIndex(c => c.id === this.currentChatId);
            if (chatIndex !== -1) {
                this.chats[chatIndex].messages = [];
                this.saveChats();
                this.updateChatHistory();
            }
        }
    }

    exportChat() {
        if (!this.currentChatId || this.currentMessages.length === 0) {
            alert('当前没有可导出的对话');
            return;
        }

        const chat = this.chats.find(c => c.id === this.currentChatId);
        const chatData = {
            title: chat?.title || '对话记录',
            exportTime: new Date().toISOString(),
            messages: this.currentMessages
        };

        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `chat_${this.currentChatId}.json`;
        link.click();
    }

    openSettings() {
        this.settingsModal.style.display = 'block';
    }

    closeSettings() {
        this.settingsModal.style.display = 'none';
    }

    saveSettings() {
        this.apiKey = this.apiKeyInput.value.trim();
        this.apiUrl = this.apiUrlInput.value.trim();
        this.temperature = parseFloat(this.temperatureSlider.value);
        this.maxTokens = parseInt(this.maxTokensInput.value);
        this.useProxyMode = this.useProxyModeCheckbox.checked;

        // 保存到本地存储
        localStorage.setItem('gpt_api_key', this.apiKey);
        localStorage.setItem('gpt_api_url', this.apiUrl);
        localStorage.setItem('gpt_temperature', this.temperature);
        localStorage.setItem('gpt_max_tokens', this.maxTokens);
        localStorage.setItem('gpt_use_proxy', this.useProxyMode);

        this.closeSettings();
        
        // 显示保存成功提示
        const originalText = this.saveSettingsBtn.textContent;
        this.saveSettingsBtn.textContent = '已保存';
        this.saveSettingsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveSettingsBtn.textContent = originalText;
            this.saveSettingsBtn.style.background = '';
        }, 2000);
    }

    async testConnection() {
        const apiKey = this.apiKeyInput.value.trim();
        const apiUrl = this.apiUrlInput.value.trim();
        const useProxy = this.useProxyModeCheckbox.checked;

        if (!apiKey || (!apiUrl && !useProxy)) {
            alert('请先填写 API 密钥和地址');
            return;
        }

        const originalText = this.testConnectionBtn.textContent;
        this.testConnectionBtn.textContent = '测试中...';
        this.testConnectionBtn.disabled = true;

        let endpoint, headers;
        
        if (useProxy) {
            // 代理模式测试
            endpoint = 'http://localhost:3001/api/chat/completions';
            headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'Accept': 'application/json'
            };
            console.log('测试代理连接到:', endpoint);
        } else {
            // 直接模式测试
            const formattedApiUrl = this.formatApiUrl(apiUrl);
            endpoint = `${formattedApiUrl}/chat/completions`;
            headers = this.getApiHeaders(apiKey, apiUrl);
            console.log('测试直接连接到:', endpoint);
        }

        try {
            console.log('测试请求头:', headers);
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    model: this.currentModel,
                    messages: [{ role: 'user', content: 'Hello' }],
                    max_tokens: 10
                }),
                mode: 'cors',
                credentials: 'omit'
            });

            console.log('测试响应状态:', response.status, response.statusText);

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await response.text();
                console.error('测试连接 - 非JSON响应:', textResponse);
                throw new Error(`API 返回了非JSON格式的响应\n请求地址: ${endpoint}\n响应内容: ${textResponse.substring(0, 200)}...`);
            }

            if (response.ok) {
                const data = await response.json();
                console.log('测试成功，响应数据:', data);
                
                this.testConnectionBtn.textContent = '连接成功 ✓';
                this.testConnectionBtn.style.background = '#28a745';
                setTimeout(() => {
                    this.testConnectionBtn.textContent = originalText;
                    this.testConnectionBtn.style.background = '';
                    this.testConnectionBtn.disabled = false;
                }, 3000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('测试失败，错误数据:', errorData);
                
                let errorMessage = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
                
                // 针对特定错误提供解决建议
                if (errorMessage.includes('unauthorized client')) {
                    errorMessage += '\n\n可能的解决方案：\n1. 检查API密钥是否正确\n2. 该服务可能需要白名单或特殊认证\n3. 尝试联系服务提供商获取正确的接入方式\n4. 检查是否需要在Discord等平台进行认证';
                }
                
                throw new Error(errorMessage);
            }
        } catch (error) {
            console.error('连接测试失败:', error);
            this.testConnectionBtn.textContent = '连接失败 ✗';
            this.testConnectionBtn.style.background = '#dc3545';
            
            // 显示详细错误信息
            let errorMessage = `连接测试失败：\n请求地址: ${endpoint}\n\n`;
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                errorMessage += '网络连接失败，可能的原因：\n1. API地址不正确\n2. 网络连接问题\n3. CORS跨域限制\n4. 服务器不可达';
            } else {
                errorMessage += `错误详情: ${error.message}`;
            }
            
            alert(errorMessage);
            
            setTimeout(() => {
                this.testConnectionBtn.textContent = originalText;
                this.testConnectionBtn.style.background = '';
                this.testConnectionBtn.disabled = false;
            }, 3000);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new AIChatApp();
});