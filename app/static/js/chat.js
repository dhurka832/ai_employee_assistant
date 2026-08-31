document.addEventListener('DOMContentLoaded', () => {
    setupChatListeners();
});

function setupChatListeners() {
    const chatForm = document.getElementById('chatForm');
    if (chatForm) {
        chatForm.addEventListener('submit', handleSendChatMessage);
    }
}

function sendSampleQuery(queryText) {
    const input = document.getElementById('chatInput');
    if (input) input.value = queryText;
    const chatTabBtn = document.getElementById('tab-chat-btn');
    if (chatTabBtn) {
        const tab = new bootstrap.Tab(chatTabBtn);
        tab.show();
    }
    const chatForm = document.getElementById('chatForm');
    if (chatForm) chatForm.requestSubmit();
}

async function handleSendChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    const question = input ? input.value.trim() : '';
    if (!question) return;

    appendUserMessage(question);
    if (input) input.value = '';

    const typingId = appendTypingIndicator();

    try {
        const res = await fetch('/chat/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: question })
        });

        removeMessage(typingId);

        if (!res.ok) {
            appendAssistantMessage("Sorry, an error occurred while processing your query.", "");
            return;
        }

        const data = await res.json();
        appendAssistantMessage(data.answer, data.generated_sql);

    } catch (err) {
        removeMessage(typingId);
        appendAssistantMessage("Could not connect to backend server.", "");
    }
}

function appendUserMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'd-flex justify-content-end mb-4';
    msgDiv.innerHTML = `
        <div class="user-bubble p-3 max-mw-80 shadow-sm">
            <p class="mb-0">${escapeHtml(text)}</p>
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return '';
    const id = 'typing-' + Date.now();
    const msgDiv = document.createElement('div');
    msgDiv.id = id;
    msgDiv.className = 'd-flex gap-3 mb-4';
    msgDiv.innerHTML = `
        <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center" style="width:40px; height:40px;">
            <i class="bi bi-robot"></i>
        </div>
        <div class="bot-bubble p-3 max-mw-80">
            <div class="typing-indicator d-flex gap-1 py-1">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function appendAssistantMessage(answerText, generatedSql = '') {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'd-flex gap-3 mb-4';

    const formattedHtml = typeof marked !== 'undefined' ? marked.parse(answerText) : escapeHtml(answerText);

    let sqlHtml = '';
    if (generatedSql) {
        sqlHtml = `
            <div class="mt-2">
                <details>
                    <summary class="small text-body-secondary text-decoration-none" style="cursor:pointer;"><i class="bi bi-code-square me-1"></i> View Executed SQL</summary>
                    <pre class="bg-dark text-light p-2 rounded-3 small mt-1 mb-0"><code>${escapeHtml(generatedSql)}</code></pre>
                </details>
            </div>
        `;
    }

    msgDiv.innerHTML = `
        <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width:40px; height:40px;">
            <i class="bi bi-robot"></i>
        </div>
        <div class="bot-bubble p-3 max-mw-80">
            <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-primary rounded-pill">SQL ENGINE</span>
            </div>
            <div class="markdown-body mb-0">
                ${formattedHtml}
            </div>
            ${sqlHtml}
        </div>
    `;

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function clearChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    chatMessages.innerHTML = `
        <div class="d-flex gap-3 mb-4">
            <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center" style="width:40px; height:40px;">
                <i class="bi bi-robot"></i>
            </div>
            <div class="message-content bg-body-tertiary p-3 rounded-4 border max-mw-80">
                <p class="mb-0">Chat history cleared. How can I assist you today?</p>
            </div>
        </div>
    `;
}
