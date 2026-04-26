const API_KEY = 'your_api_key_here'; // Replace with your OpenAI API key

const messages = [];

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
}

function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

async function sendMessage() {
    const input = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const message = input.value.trim(); 
    
    if (!message) return;

    if (!API_KEY) {
        alert('Please set your API_KEY in the script');
        return;
    }

    input.disabled = true;
    sendBtn.disabled = true;

    addMessage(message, 'user');

    messages.push({ role: 'user', content: message });

    input.value = '';
    input.style.height = 'auto';

    const loadingMsg = addMessage('Thinking...', 'assistant');
    loadingMsg.classList.add('loading');

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + API_KEY
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: messages
            })
        });

        if (!response.ok) {
            throw new Error('API request failed: ' + response.status);
        }

        const data = await response.json();
        const assistantReply = data.choices[0].message.content;

        loadingMsg.remove();

        addMessage(assistantReply, 'assistant');

        messages.push({ role: 'assistant', content: assistantReply });

    } catch (error) {
        loadingMsg.remove();
        addMessage('Error: ' + error.message, 'assistant');
    } finally {
        input.disabled = false;
        sendBtn.disabled = false;
        input.focus();
    }
}

function addMessage(content, role) {
    const container = document.getElementById('chat-container');
    
    const messageDiv = document.createElement('div');
    messageDiv.style.display = 'flex';
    messageDiv.style.gap = '12px';
    messageDiv.style.padding = role === 'user' ? '10px 0' : '10px 0';
    
    const avatar = document.createElement('div');
    avatar.style.width = '36px';
    avatar.style.height = '36px';
    avatar.style.borderRadius = '4px';
    avatar.style.display = 'flex';
    avatar.style.alignItems = 'center';
    avatar.style.justifyContent = 'center';
    avatar.style.flexShrink = '0';
    avatar.style.fontWeight = '600';
    avatar.style.fontSize = '14px';
    
    if (role === 'user') {
        avatar.style.backgroundColor = '#10a37f';
        avatar.style.color = 'white';
        avatar.textContent = 'You';
    } else {
        avatar.style.backgroundColor = '#5436da';
        avatar.style.color = 'white';
        avatar.textContent = 'AI';
    }
    
    const contentDiv = document.createElement('div');
    contentDiv.style.flex = '1';
    contentDiv.style.maxWidth = '800px';
    
    const textP = document.createElement('p');
    textP.style.margin = '0';
    textP.style.color = role === 'user' ? '#ececf1' : '#ececf1';
    textP.style.fontSize = '16px';
    textP.style.lineHeight = '1.5';
    textP.textContent = content;
    
    contentDiv.appendChild(textP);
    
    const timestamp = document.createElement('span');
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    timestamp.textContent = timeStr;
    timestamp.style.fontSize = '12px';
    timestamp.style.color = '#6e6e80';
    timestamp.style.marginTop = '4px';
    timestamp.style.display = 'block';
    
    contentDiv.appendChild(timestamp);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    container.appendChild(messageDiv);
    
    container.scrollTop = container.scrollHeight;

    return messageDiv;
}

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('user-input');
    input.addEventListener('input', function() {
        autoResize(this);
    });
    input.addEventListener('keydown', handleKeyDown);
});