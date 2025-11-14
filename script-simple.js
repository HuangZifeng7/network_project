class GPTChatApp {
    constructor() {
        // 默认配置
        this.apiKey = localStorage.getItem('gpt_api_key') || 'sk-p2o5VjSZlevg2SD6xWWK5HrpbWDDINrcfLfSIALXowA3TTMm';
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
        this.chatList = document.getElementById('chatList');
        this.newChatBtn = document.getElementById('newChatBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.apiKeyInput = document.getElementById('apiKeyInput');
        this.apiUrlInput = document.getElementById('apiUrlInput');
        this.temperatureSlider = document.getElementById('temperatureSlider');
        this.temperatureValue = document.getElementById('temperatureValue');
        this.maxTokensInput = document.getElementById('maxTokensInput');
        this.saveSettingsBtn = document.getElementById('saveSettingsBtn');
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
            this.updateModelInfo();
        });

        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.settingsModal.querySelector('.close').addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        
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
            this.addMessage('assistant', response);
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

        const endpoint = `${this.apiUrl}/chat/completions`;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.currentModel,
                    messages: messages,
                    temperature: this.temperature,
                    max_tokens: this.maxTokens
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `HTTP ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('API调用错误:', error);
            throw error;
        }
    }

    addMessage(role, content) {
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
        messageContent.textContent = content;
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(avatar);
        const contentWrapper = document.createElement('div');
        contentWrapper.appendChild(messageContent);
        contentWrapper.appendChild(messageTime);
        messageDiv.appendChild(contentWrapper);
        
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        this.currentMessages.push({ role, content });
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

        localStorage.setItem('gpt_api_key', this.apiKey);
        localStorage.setItem('gpt_api_url', this.apiUrl);
        localStorage.setItem('gpt_temperature', this.temperature);
        localStorage.setItem('gpt_max_tokens', this.maxTokens);

        this.closeSettings();
        
        const originalText = this.saveSettingsBtn.textContent;
        this.saveSettingsBtn.textContent = '已保存';
        this.saveSettingsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveSettingsBtn.textContent = originalText;
            this.saveSettingsBtn.style.background = '';
        }, 2000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new GPTChatApp();
});