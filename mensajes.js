// mensajes.js
const sessionUsername = localStorage.getItem('session');
if (!sessionUsername || sessionUsername === 'ADMIN') {
    window.location.href = 'login.html';
}

function logout() {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(253, 251, 247, 0.95)';
    overlay.style.zIndex = '9999';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.transition = 'opacity 0.3s ease';
    overlay.style.opacity = '0';
    
    overlay.innerHTML = `
        <div style="width: 50px; height: 50px; border: 5px solid #f1f2f6; border-top: 5px solid #ff6b6b; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem;"></div>
        <h2 style="color: #2d3436;">Cerrando sesión...</h2>
        <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
    `;
    
    document.body.appendChild(overlay);
    setTimeout(() => overlay.style.opacity = '1', 10);

    setTimeout(() => {
        localStorage.removeItem('session');
        window.location.href = 'index.html';
    }, 1500);
}

let users = JSON.parse(localStorage.getItem('users')) || [];
let chats = JSON.parse(localStorage.getItem('chats')) || {};

const currentUser = users.find(u => u.username === sessionUsername);
const followingListEl = document.getElementById('following-list');
const activeChatEl = document.getElementById('active-chat');
const noChatEl = document.getElementById('no-chat-selected');
const chatMessagesEl = document.getElementById('chat-messages');
const chatUserNameEl = document.getElementById('chat-user-name');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

let currentChatUser = null;

function renderFollowingList() {
    followingListEl.innerHTML = '';
    const followingUsernames = currentUser.following || [];
    
    if (followingUsernames.length === 0) {
        followingListEl.innerHTML = '<p style="color:#b2bec3; font-size:0.9rem; text-align:center; margin-top: 1rem;">No sigues a nadie aún. Ve al muro global para conectar con chefs.</p>';
        return;
    }
    
    followingUsernames.forEach(username => {
        const user = users.find(u => u.username === username);
        if (!user) return;
        
        const div = document.createElement('div');
        div.className = 'following-item';
        div.innerHTML = `
            <img src="${user.profilePic || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23ccc\'><path d=\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\'/></svg>'}" class="following-avatar" alt="Avatar">
            <div class="following-info">
                <strong>${user.nombres} ${user.apellidos}</strong>
                <span>@${user.username}</span>
            </div>
        `;
        
        div.onclick = () => openChat(username);
        followingListEl.appendChild(div);
    });
}

function getChatId(user1, user2) {
    return [user1, user2].sort().join('_');
}

function openChat(username) {
    currentChatUser = username;
    const user = users.find(u => u.username === username);
    
    // UI Update
    noChatEl.style.display = 'none';
    activeChatEl.style.display = 'flex';
    activeChatEl.classList.remove('hidden');
    chatUserNameEl.textContent = `${user.nombres} ${user.apellidos} (@${username})`;
    
    renderMessages();
}

function renderMessages() {
    if (!currentChatUser) return;
    
    const chatId = getChatId(sessionUsername, currentChatUser);
    const chat = chats[chatId] || { messages: [] };
    
    chatMessagesEl.innerHTML = '';
    
    chat.messages.forEach(msg => {
        const isMe = msg.sender === sessionUsername;
        const div = document.createElement('div');
        div.className = `message-bubble ${isMe ? 'sent' : 'received'}`;
        div.innerHTML = `
            <p>${msg.text}</p>
            <span class="message-time">${msg.time}</span>
        `;
        chatMessagesEl.appendChild(div);
    });
    
    // Scroll to bottom
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentChatUser) return;
    
    const text = chatInput.value.trim();
    if (!text) return;
    
    const chatId = getChatId(sessionUsername, currentChatUser);
    if (!chats[chatId]) {
        chats[chatId] = { participants: [sessionUsername, currentChatUser], messages: [] };
    }
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    chats[chatId].messages.push({
        sender: sessionUsername,
        text: text,
        time: timeString,
        timestamp: Date.now()
    });
    
    localStorage.setItem('chats', JSON.stringify(chats));
    chatInput.value = '';
    renderMessages();
});

// Inicializar
renderFollowingList();
