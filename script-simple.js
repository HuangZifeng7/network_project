class GPTChatApp {
    constructor() {
        // 默认配置
        // 不要在代码中硬编码 API Key；默认为空，用户需在设置中填写
        this.apiKey = localStorage.getItem('gpt_api_key') || '';
        this.apiUrl = localStorage.getItem('gpt_api_url') || 'https://agentrouter.org/v1';
        this.temperature = parseFloat(localStorage.getItem('gpt_temperature')) || 0.7;
        this.maxTokens = parseInt(localStorage.getItem('gpt_max_tokens')) || 2048;
        this.currentModel = localStorage.getItem('gpt_model') || 'gpt-3.5-turbo';
        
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
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.modelSelect = document.getElementById('modelSelect');
        this.customModelInput = document.getElementById('customModelInput');
        this.chatList = document.getElementById('chatList');
        this.newChatBtn = document.getElementById('newChatBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.apiKeyInput = document.getElementById('apiKeyInput');
        this.apiUrlInput = document.getElementById('apiUrlInput');
        this.providerSelect = document.getElementById('providerSelect');
        this.apiKeyHeaderInput = document.getElementById('apiKeyHeaderInput');
        this.temperatureSlider = document.getElementById('temperatureSlider');
        this.temperatureValue = document.getElementById('temperatureValue');
        this.maxTokensInput = document.getElementById('maxTokensInput');
        this.saveSettingsBtn = document.getElementById('saveSettingsBtn');
        this.testApiBtn = document.getElementById('testApiBtn');
    }

    bindEvents() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        this.messageInput.addEventListener('input', () => {
            this.autoResizeTextarea();
            this.updateCharCount();
        });

        this.newChatBtn.addEventListener('click', () => this.createNewChat());
        this.clearBtn.addEventListener('click', () => this.clearCurrentChat());
        this.exportBtn.addEventListener('click', () => this.exportChat());
        this.modelSelect.addEventListener('change', (e) => {
            this.currentModel = e.target.value;
            localStorage.setItem('gpt_model', this.currentModel);
            // 清除自定义模型输入（若存在）
            if (this.customModelInput) {
                this.customModelInput.value = '';
                localStorage.removeItem('gpt_custom_model');
            }
            this.updateModelInfo();
        });

        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.settingsModal.querySelector('.close').addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        if (this.testApiBtn) this.testApiBtn.addEventListener('click', () => this.testApiSettings());
        if (this.providerSelect) this.providerSelect.addEventListener('change', (e) => {
            this.currentProvider = e.target.value;
            localStorage.setItem('gpt_provider', this.currentProvider);
        });
        if (this.customModelInput) this.customModelInput.addEventListener('input', (e) => {
            const v = e.target.value.trim();
            if (v) {
                this.currentModel = v;
                localStorage.setItem('gpt_custom_model', v);
            } else {
                localStorage.removeItem('gpt_custom_model');
            }
            this.updateModelInfo();
        });
        
        this.temperatureSlider.addEventListener('input', (e) => {
            this.temperatureValue.textContent = e.target.value;
        });

        window.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });
    }

    loadSettings() {
        this.modelSelect.value = this.currentModel;
        this.apiKeyInput.value = this.apiKey;
        this.apiUrlInput.value = this.apiUrl;
        this.temperatureSlider.value = this.temperature;
        this.temperatureValue.textContent = this.temperature;
        this.maxTokensInput.value = this.maxTokens;
        this.updateModelInfo();
        // provider 和 apiKeyHeader
        if (this.providerSelect) {
            this.currentProvider = localStorage.getItem('gpt_provider') || 'openai';
            this.providerSelect.value = this.currentProvider;
        }
        if (this.apiKeyHeaderInput) {
            this.apiKeyHeader = localStorage.getItem('gpt_api_key_header') || 'Authorization';
            this.apiKeyHeaderInput.value = this.apiKeyHeader;
        }
        // 加载自定义模型（优先于下拉）
        if (this.customModelInput) {
            const custom = localStorage.getItem('gpt_custom_model') || '';
            this.customModelInput.value = custom;
            if (custom) {
                this.currentModel = custom;
            }
        }
        // 如果 currentModel 不在下拉中，尝试不改变下拉（显示自定义模型）
        try {
            const opt = Array.from(this.modelSelect.options).find(o => o.value === this.currentModel);
            if (opt) this.modelSelect.value = this.currentModel;
        } catch (e) {
            // ignore
        }
    }

    updateModelInfo() {
        const modelInfo = document.querySelector('.model-info');
        if (modelInfo) {
            modelInfo.textContent = `使用 ${this.currentModel.toUpperCase()} 模型`;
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

        if (!this.currentChatId) {
            this.createNewChat();
        }

        this.addMessage('user', message);
        this.messageInput.value = '';
        this.autoResizeTextarea();
        this.updateCharCount();

        this.showTypingIndicator();
        this.sendBtn.disabled = true;

        try {
            const response = await this.callGPTAPI(message);
            this.hideTypingIndicator();
            // callGPTAPI 现在返回对象 { text, reasoning }
            if (response && typeof response === 'object' && ('text' in response || 'reasoning' in response)) {
                this.addMessage('assistant', response.text || '', response.reasoning || '');
                // 保存原始合并内容为 string 以便历史记录
                this.currentMessages.push({ role: 'assistant', content: response.text || '' });
            } else {
                this.addMessage('assistant', String(response || ''));
                this.currentMessages.push({ role: 'assistant', content: String(response || '') });
            }
            this.saveCurrentChat();
        } catch (error) {
            this.hideTypingIndicator();
            this.showError('发送失败: ' + error.message);
        } finally {
            this.sendBtn.disabled = false;
        }
    }

    async callGPTAPI(message) {
        const messages = [
            ...this.currentMessages,
            { role: 'user', content: message }
        ];

        const endpoint = `${this.apiUrl.replace(/\/$/, '')}/chat/completions`;

        try {
            // 构造请求头（允许自定义 header 名称，例如 X-API-Key）
            const headers = { 'Content-Type': 'application/json' };
            const headerName = (this.apiKeyHeader || 'Authorization').trim();
            if (headerName.toLowerCase() === 'authorization') {
                headers[headerName] = `Bearer ${this.apiKey}`;
            } else {
                headers[headerName] = this.apiKey;
            }

            // 构造请求体，根据提供方选择不同格式
            let body;
            if (this.currentProvider === 'zhipu') {
                // 智谱 API 文档示例使用与 OpenAI 类似的 messages 字段
                body = {
                    model: this.currentModel,
                    messages: messages,
                    temperature: this.temperature,
                    max_tokens: this.maxTokens
                };
                // 按智谱文档示例，启用 thinking（如果适用）
                try {
                    body.thinking = { type: 'enabled' };
                } catch (e) {
                    // ignore
                }
            } else {
                body = {
                    model: this.currentModel,
                    messages: messages,
                    temperature: this.temperature,
                    max_tokens: this.maxTokens
                };
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                // 解析返回的错误信息以提供更友好的提示
                const errorData = await response.json().catch(() => ({}));
                const serverMessage = errorData.error?.message || errorData.message || '';

                if (response.status === 401 || /unauthorized|invalid api key|unauth/i.test(serverMessage)) {
                    throw new Error('发送失败: 未授权（API Key 无效或未配置）。请在设置中填写正确的 API 密钥，或检查所使用的 API 提供方。');
                }

                // 常见的模型不存在/不可用提示
                if (/model not found|model不存在|模型不存在|model_unknown|model_not_found/i.test(serverMessage)) {
                    throw new Error('发送失败: 模型不存在，请检查模型代码或切换为支持的模型。');
                }

                // 特殊处理智谱/第三方网关返回的 unauthorized client
                if (/unauthorized client detected/i.test(serverMessage)) {
                    throw new Error('发送失败: 未授权的客户端（第三方 API 限制）。如果你正在使用智谱或其它网关，请联系对方支持或改用兼容 OpenAI 的代理。');
                }

                // 其他 HTTP 错误
                throw new Error(serverMessage || `HTTP ${response.status}`);
            }

            const data = await response.json().catch(() => ({}));
            // 兼容不同返回结构，确保能取到文本内容
            // 兼容多种返回字段（包含智谱的 reasoning_content）
            let content = data.choices?.[0]?.message?.content ?? '';
            const reasoningContent = data.choices?.[0]?.message?.reasoning_content ?? '';
            if ((!content || String(content).trim() === '') && reasoningContent) {
                content = reasoningContent;
            }
            content = content || data.choices?.[0]?.text || data.data?.[0]?.content || data.data?.[0]?.text || data.result || data.output?.[0]?.content || '';

            // 如果返回被截断（finish_reason === 'length'），先在内容末尾添加提示，然后尝试一次自动续写以补全回答
            try {
                const finishReason = data.choices?.[0]?.finish_reason;
                if (finishReason === 'length') {
                    content = (content || '') + '\n\n[注意] 响应可能被截断（finish_reason: length）。尝试自动续写中...';

                    // 自动续写一次（防止无限循环），向模型发送一个简短的继续请求
                    try {
                        const contMessages = [
                            ...messages,
                            { role: 'user', content: '请继续' }
                        ];

                        const contBody = {
                            model: this.currentModel,
                            messages: contMessages,
                            temperature: this.temperature,
                            max_tokens: Math.min(this.maxTokens, 4096)
                        };
                        if (this.currentProvider === 'zhipu') {
                            try { contBody.thinking = { type: 'enabled' }; } catch (e) {}
                        }

                        const contResp = await fetch(`${this.apiUrl.replace(/\/$/, '')}/chat/completions`, {
                            method: 'POST',
                            headers: headers,
                            body: JSON.stringify(contBody)
                        });

                        if (contResp.ok) {
                            const contData = await contResp.json().catch(() => ({}));
                            console.debug('callGPTAPI continuation response raw:', contData);
                            let contText = contData.choices?.[0]?.message?.content ?? '';
                            if ((!contText || String(contText).trim() === '') && contData.choices?.[0]?.message?.reasoning_content) {
                                contText = contData.choices[0].message.reasoning_content;
                            }
                            contText = contText || contData.choices?.[0]?.text || contData.data?.[0]?.content || contData.result || '';
                            if (contText) {
                                content = content + '\n\n' + contText + '\n\n[已自动续写]';
                            } else {
                                content = content + '\n\n[自动续写未返回额外内容]';
                            }
                        } else {
                            const contErr = await contResp.json().catch(() => ({}));
                            console.warn('callGPTAPI continuation failed:', contErr);
                            content = content + '\n\n[自动续写请求失败]';
                        }
                    } catch (e) {
                        console.error('自动续写出错:', e);
                        content = content + '\n\n[自动续写出错]';
                    }
                }
            } catch (e) {}
                // 如果内容为空，返回服务器响应摘要作为 assistant 消息（便于调试），并在控制台打印完整响应
                if (!content || String(content).trim() === '') {
                    const snippet = JSON.stringify(data, null, 2).slice(0, 2000);
                    console.warn('callGPTAPI: response parsed but content empty, server response snippet:', snippet);
                    const debugMessage = '[注意] API 返回内容为空，以下为服务器响应摘要：\n' + snippet + '\n\n(完整响应已打印到控制台，搜索 "callGPTAPI response raw")';
                    return { text: debugMessage, reasoning: reasoningContent || snippet, raw: data };
                }

                // 返回一个对象，包含主文本与 reasoning（如果存在）以及原始响应（用于调试）
                try {
                    return { text: content, reasoning: reasoningContent || '', raw: data };
                } catch (e) {
                    return { text: content, reasoning: reasoningContent || '', raw: data };
                }
        } catch (error) {
            console.error('API调用错误:', error);
            throw error;
        }
    }

    addMessage(role, content, reasoning) {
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

        // 如果是 assistant，使用打字机效果渲染主文本
        if (role === 'assistant') {
            // 留空，后面通过 typeText 渲染
            messageContent.textContent = '';
            // 主文本将在 append 后由 typeText 填充
        } else {
            messageContent.textContent = content;
        }
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(avatar);
        const contentWrapper = document.createElement('div');
        contentWrapper.appendChild(messageContent);
        // 如果提供了 reasoning 内容，则添加一个折叠的思考过程面板
        if (role === 'assistant' && reasoning) {
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'reasoning-toggle';
            toggleBtn.textContent = '显示思考过程';
            toggleBtn.style.marginTop = '8px';
            toggleBtn.style.fontSize = '12px';
            toggleBtn.style.cursor = 'pointer';

            const reasoningBlock = document.createElement('div');
            reasoningBlock.className = 'reasoning-content';
            reasoningBlock.style.display = 'none';
            // 存放原始未转义的思考内容（在打开时逐字显示）
            reasoningBlock.dataset.source = reasoning;

            toggleBtn.addEventListener('click', async () => {
                if (reasoningBlock.style.display === 'none') {
                    reasoningBlock.style.display = 'block';
                    toggleBtn.textContent = '隐藏思考过程';
                    // 如果尚未填充内容，则逐字打字显示
                    if (!reasoningBlock.dataset.filled) {
                        await this.typeText(reasoningBlock, reasoningBlock.dataset.source || '', 6);
                        reasoningBlock.dataset.filled = '1';
                    }
                } else {
                    reasoningBlock.style.display = 'none';
                    toggleBtn.textContent = '显示思考过程';
                }
            });

            contentWrapper.appendChild(toggleBtn);
            contentWrapper.appendChild(reasoningBlock);
        }
        contentWrapper.appendChild(messageTime);
        messageDiv.appendChild(contentWrapper);

        // 仅在用户处于底部附近时自动滚动，避免打字或新消息时把用户的历史滚动位置强行拉回底部
        const wasNearBottom = this.isUserNearBottom();

        this.chatMessages.appendChild(messageDiv);
        if (wasNearBottom) {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }

        // 尝试渲染数学公式（如果页面已加载 KaTeX 的 auto-render）
        try {
            this.renderMath(messageContent);
        } catch (e) {
            // 忽略渲染错误，继续正常显示文本
        }

        // 对 assistant 使用打字机效果渲染主文本，默认显示简洁摘要并提供“查看详情”切换
        if (role === 'assistant') {
            const mainText = typeof content === 'string' ? content : (content?.text || '');
            const SUMMARY_MAX = 300; // 默认摘要字符数
            const summary = this.summarizeText(mainText, SUMMARY_MAX);

            // 先显示摘要（打字效果）
            this.typeText(messageContent, summary, 10).catch(() => { messageContent.textContent = summary; });

            // 如果摘要与全文不同，则提供查看详情按钮
            if (summary !== (mainText || '')) {
                const detailBtn = document.createElement('button');
                detailBtn.className = 'expand-btn';
                detailBtn.textContent = '查看详情';
                detailBtn.style.marginTop = '8px';
                detailBtn.style.fontSize = '12px';
                detailBtn.style.cursor = 'pointer';
                detailBtn.dataset.expanded = '0';

                detailBtn.addEventListener('click', async () => {
                    if (detailBtn.dataset.expanded === '1') {
                        // 收起为摘要
                        detailBtn.dataset.expanded = '0';
                        detailBtn.textContent = '查看详情';
                        await this.typeText(messageContent, summary, 6).catch(() => { messageContent.textContent = summary; });
                        // 隐藏思考过程区域（若存在）
                        const rb = contentWrapper.querySelector('.reasoning-content');
                        if (rb) rb.style.display = 'none';
                    } else {
                        // 展开为完整内容
                        detailBtn.dataset.expanded = '1';
                        detailBtn.textContent = '收起详情';
                        await this.typeText(messageContent, mainText, 4).catch(() => { messageContent.textContent = mainText; });
                        // 如果存在思考过程块，则显示它（并触发填充）
                        const rb = contentWrapper.querySelector('.reasoning-content');
                        const toggle = contentWrapper.querySelector('.reasoning-toggle');
                        if (rb) {
                            rb.style.display = 'block';
                            if (!rb.dataset.filled) {
                                // 以较快速度填充思考过程
                                await this.typeText(rb, rb.dataset.source || '', 6);
                                rb.dataset.filled = '1';
                            }
                        }
                        if (toggle) toggle.textContent = '隐藏思考过程';
                    }
                    if (wasNearBottom) this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
                });

                contentWrapper.insertBefore(detailBtn, messageTime);
            }
        }

        this.currentMessages.push({ role, content: typeof content === 'string' ? content : (content?.text || '') });
    }

    // 判断用户是否靠近滚动容器底部（像素阈值可调）
    isUserNearBottom() {
        try {
            const el = this.chatMessages;
            const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
            return distance < 200; // 如果离底部小于200px则认为在底部附近
        } catch (e) {
            return true;
        }
    }

    // 生成简洁摘要：优先使用第一段落，再按字符数裁剪
    summarizeText(text, maxChars = 300) {
        if (!text) return '';
        const cleaned = String(text).trim();
        const paragraphs = cleaned.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        let first = paragraphs.length > 0 ? paragraphs[0] : cleaned;
        if (first.length > maxChars) {
            return first.slice(0, maxChars) + '...';
        }
        if (cleaned.length > maxChars) {
            return cleaned.slice(0, maxChars) + '...';
        }
        return first;
    }

    // 逐字渲染文本到元素中，带光标效果
    async typeText(element, text, delay = 20) {
        element.textContent = '';
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.textContent = ' ';
        element.appendChild(cursor);

        // 在开始时判断用户是否靠近底部，决定是否自动滚动
        const autoScroll = this.isUserNearBottom();

        for (let i = 0; i < (text || '').length; i++) {
            cursor.insertAdjacentText('beforebegin', text.charAt(i));
            // 仅当用户在底部附近时才持续滚动以跟随输出
            if (autoScroll && i % 10 === 0) {
                this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
            }
            await new Promise(r => setTimeout(r, delay));
        }

        // 结束时确保滚到底部（如果开始时在底部）
        if (autoScroll) {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }

        cursor.remove();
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

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message assistant';
        errorDiv.innerHTML = `
            <div class="message-avatar" style="background: #dc3545;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div>
                <div class="message-content" style="background: #f8d7da; color: #721c24; border-color: #f5c6cb;">
                    ${message}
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
                </div>
            </div>
        `;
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
        if (this.providerSelect) this.currentProvider = this.providerSelect.value;
        if (this.apiKeyHeaderInput) this.apiKeyHeader = this.apiKeyHeaderInput.value.trim() || 'Authorization';
        // 自定义模型处理：优先保存 customModel，如果为空则以下拉为准
        if (this.customModelInput && this.customModelInput.value.trim()) {
            this.currentModel = this.customModelInput.value.trim();
            localStorage.setItem('gpt_custom_model', this.currentModel);
            localStorage.setItem('gpt_model', this.currentModel);
        } else if (this.modelSelect) {
            this.currentModel = this.modelSelect.value;
            localStorage.setItem('gpt_model', this.currentModel);
            localStorage.removeItem('gpt_custom_model');
        }

        localStorage.setItem('gpt_api_key', this.apiKey);
        localStorage.setItem('gpt_api_url', this.apiUrl);
        localStorage.setItem('gpt_temperature', this.temperature);
        localStorage.setItem('gpt_max_tokens', this.maxTokens);
        if (this.currentProvider) localStorage.setItem('gpt_provider', this.currentProvider);
        if (this.apiKeyHeader) localStorage.setItem('gpt_api_key_header', this.apiKeyHeader);

        this.closeSettings();
        
        const originalText = this.saveSettingsBtn.textContent;
        this.saveSettingsBtn.textContent = '已保存';
        this.saveSettingsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveSettingsBtn.textContent = originalText;
            this.saveSettingsBtn.style.background = '';
        }, 2000);
    }

    // 测试当前 API 设置能否成功调用模型
    async testApiSettings(retrying = false) {
        if (!this.apiUrl || !this.apiKey) {
            alert('请先在设置中填写 API 地址和 API 密钥后再测试。');
            return;
        }

        const btn = this.testApiBtn;
        const originalText = btn ? btn.textContent : '';
        if (btn) {
            btn.disabled = true;
            btn.textContent = '测试中...';
        }

        const endpoint = `${this.apiUrl.replace(/\/$/, '')}/chat/completions`;

        const headers = { 'Content-Type': 'application/json' };
        const headerName = (this.apiKeyHeader || 'Authorization').trim();
        if (headerName.toLowerCase() === 'authorization') {
            headers[headerName] = `Bearer ${this.apiKey}`;
        } else {
            headers[headerName] = this.apiKey;
        }

        // 构造测试请求体并发送
        const testBody = {
            model: this.currentModel,
            messages: [{ role: 'user', content: '测试连接' }],
            temperature: 0,
            max_tokens: 1
        };
        // 如果是智谱并且模型为 glm-*，按示例启用 thinking
        try {
            if (this.currentProvider === 'zhipu' && /^glm-/i.test(this.currentModel)) {
                testBody.thinking = { type: 'enabled' };
            }
        } catch (e) {}

        try {
            const resp = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(testBody) });
            const data = await resp.json().catch(() => ({}));

            if (!resp.ok) {
                const serverMessage = data.error?.message || data.message || JSON.stringify(data);
                if (resp.status === 401 || /unauthorized|invalid api key|unauth/i.test(serverMessage)) {
                    alert('测试失败：未授权（API Key 无效或未配置）。请核对 API 密钥。');
                    return;
                }

                if (/unauthorized client detected/i.test(serverMessage)) {
                    alert('测试失败：未授权的客户端（第三方网关限制）。请联系网关支持或改用兼容代理。');
                    return;
                }

                if (/model not found|model不存在|模型不存在|model_unknown|model_not_found/i.test(serverMessage)) {
                    // 如果是智谱，提示用户是否切换到常用模型 glm-4.6 并重试
                    if (this.currentProvider === 'zhipu' && !retrying) {
                        const ok = confirm('测试失败：模型不存在。是否将模型切换为常用模型 "glm-4.6" 并重试？\n(建议使用智谱平台控制台查看可用模型)');
                        if (ok) {
                            this.currentModel = 'glm-4.6';
                            if (this.modelSelect) this.modelSelect.value = this.currentModel;
                            localStorage.setItem('gpt_model', this.currentModel);
                            // 等待 UI 更新后重试一次
                            return await this.testApiSettings(true);
                        }
                    }

                    alert('测试失败：模型不存在。请检查模型名或换用其他模型。');
                    return;
                }

                alert('测试失败：' + serverMessage);
                return;
            }

            const preview = data.choices?.[0]?.message?.content ?? data.choices?.[0]?.text ?? JSON.stringify(data).slice(0, 300);
            alert('测试成功！响应示例：\n' + (preview || '[无内容]'));
        } catch (err) {
            console.error('测试 API 连接时发生错误:', err);
            alert('测试失败：网络或跨域错误。请检查 API 地址是否可达，或在控制台查看详细错误信息。');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.textContent = originalText;
            }
        }
    }

    // 渲染数学公式（KaTeX auto-render）
    renderMath(element) {
        // 如果 KaTeX auto-render 尚未加载，稍后重试
        if (typeof renderMathInElement === 'undefined') {
            setTimeout(() => this.renderMath(element), 100);
            return;
        }

        try {
            renderMathInElement(element, {
                delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '\\[', right: '\\]', display: true},
                    {left: '$', right: '$', display: false},
                    {left: '\\(', right: '\\)', display: false}
                ],
                throwOnError: false,
                errorColor: '#cc0000',
                strict: false
            });
        } catch (e) {
            console.error('数学公式渲染失败:', e);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new GPTChatApp();
});