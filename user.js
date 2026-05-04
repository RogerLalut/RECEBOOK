// Proteger la ruta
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
let currentUserIndex = users.findIndex(u => u.username === sessionUsername);

if (currentUserIndex === -1) {
    logout(); // Fallback si no existe
}

let currentUser = users[currentUserIndex];

// Referencias DOM Perfil
const pUsername = document.getElementById('p-username');
const pNombres = document.getElementById('p-nombres');
const pApellidos = document.getElementById('p-apellidos');
const pEmail = document.getElementById('p-email');
const profileImgPreview = document.getElementById('profile-img-preview');
const profilePicInput = document.getElementById('profile-pic-input');
const profileForm = document.getElementById('profile-form');

// Referencias DOM Blog
const blogForm = document.getElementById('blog-form');
const blogInput = document.getElementById('blog-input');
const blogFeed = document.getElementById('blog-feed');

function loadProfile() {
    pUsername.value = currentUser.username;
    pNombres.value = currentUser.nombres || '';
    pApellidos.value = currentUser.apellidos || '';
    pEmail.value = currentUser.email || '';
    
    if (currentUser.profilePic) {
        profileImgPreview.src = currentUser.profilePic;
    }
}

// Convertir foto a Base64 y guardarla
profilePicInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const base64Img = e.target.result;
            profileImgPreview.src = base64Img;
            currentUser.profilePic = base64Img;
            
            users[currentUserIndex] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
        };
        reader.readAsDataURL(file);
    }
});

// Establecer avatar genérico
window.setGenericAvatar = function(src) {
    profileImgPreview.src = src;
    currentUser.profilePic = src;
    users[currentUserIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
};

// Actualizar Datos de Perfil
profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    currentUser.nombres = pNombres.value;
    currentUser.apellidos = pApellidos.value;
    currentUser.email = pEmail.value;
    
    users[currentUserIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
    alert('¡Datos actualizados con éxito!');
});

// Sistema de Blog
function renderBlog() {
    blogFeed.innerHTML = '';
    const posts = currentUser.blogPosts || [];
    
    // Mostrar en orden inverso (más recientes primero)
    [...posts].reverse().forEach(post => {
        const div = document.createElement('div');
        div.className = 'blog-post';
        div.id = `post-${post.id}`;
        
        let imgHtml = '';
        if (post.image) {
            imgHtml = `<img src="${post.image}" alt="Foto receta" style="width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 16px; margin: 1.5rem 0; box-shadow: 0 8px 20px rgba(0,0,0,0.08);">`;
        }
        
        let actionsHtml = `
            <button onclick="editPost('${currentUser.username}', '${post.id}')" style="background:#feca57; color:#2d3436; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600; margin-left: 0.5rem;">Editar</button>
            <button onclick="deletePost('${currentUser.username}', '${post.id}')" style="background:#ff6b6b; color:white; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600; margin-left: 0.5rem;">Eliminar</button>
        `;

        div.innerHTML = `
            <div class="post-header" style="display:flex; align-items:center; gap:1rem; margin-bottom:1rem;">
                <div style="flex:1;">
                    <span class="post-date" style="font-size:0.8rem; color: #b2bec3;">${post.date}</span>
                </div>
                <div>${actionsHtml}</div>
            </div>
            <h4 style="font-size:1.8rem; font-weight:800; color:#2d3436; margin-bottom:1rem; line-height: 1.2;">${post.title || 'Receta sin título'}</h4>
            <p class="post-content" style="color: #636e72; font-size: 1.05rem; line-height: 1.8;">${post.content}</p>
            ${imgHtml}
        `;
        blogFeed.appendChild(div);
    });
}

blogForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('recipe-title').value.trim();
    const content = blogInput.value.trim();
    const imageFile = document.getElementById('recipe-image').files[0];
    
    if (!content || !title) return;
    
    if (!currentUser.blogPosts) {
        currentUser.blogPosts = [];
    }
    
    const now = new Date();
    const dateString = `${now.toLocaleDateString()} a las ${now.toLocaleTimeString()}`;
    const newId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    
    const savePost = (imageBase64) => {
        currentUser.blogPosts.push({
            id: newId,
            title: title,
            content: content,
            image: imageBase64,
            date: dateString,
            timestamp: Date.now(),
            comments: [],
            ratings: []
        });
        
        users[currentUserIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        
        blogForm.reset();
        renderBlog();
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            savePost(e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        savePost(null);
    }
});

// Iniciar Vista
loadProfile();
renderBlog();

window.editPost = function(authorUsername, postId) {
    if (authorUsername !== currentUser.username) return;
    const postIndex = currentUser.blogPosts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        const post = currentUser.blogPosts[postIndex];
        
        const postDiv = document.getElementById(`post-${postId}`);
        if (postDiv) {
            postDiv.innerHTML = `
                <div style="background: white; padding: 1.5rem; border-radius: 16px; border: 2px dashed #ff6b6b;">
                    <h4 style="margin-bottom: 1rem; color: #2d3436;">Editar Publicación</h4>
                    <div class="input-group">
                        <label>Título</label>
                        <input type="text" id="edit-title-${postId}" style="width: 100%; padding: 0.8rem; border-radius: 12px; border: 2px solid #dfe6e9; margin-bottom: 1rem; outline: none;">
                    </div>
                    <div class="input-group">
                        <label>Contenido</label>
                        <textarea id="edit-content-${postId}" rows="4" style="width: 100%; padding: 0.8rem; border-radius: 12px; border: 2px solid #dfe6e9; margin-bottom: 1rem; resize: vertical; outline: none;"></textarea>
                    </div>
                    <div class="input-group">
                        <label>Cambiar Foto (Opcional)</label>
                        <input type="file" id="edit-image-${postId}" accept="image/*" style="width: 100%; padding: 0.8rem; border-radius: 12px; border: 2px solid #dfe6e9; margin-bottom: 1rem; outline: none;">
                    </div>
                    <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                        <button onclick="saveEdit('${authorUsername}', '${postId}')" class="submit-btn" style="padding: 0.6rem 1.5rem; font-size: 0.9rem;">Guardar</button>
                        <button onclick="renderBlog()" class="clear-btn" style="padding: 0.6rem 1.5rem; font-size: 0.9rem;">Cancelar</button>
                    </div>
                </div>
            `;
            document.getElementById(`edit-title-${postId}`).value = post.title || '';
            document.getElementById(`edit-content-${postId}`).value = post.content || '';
        }
    }
};

window.saveEdit = function(authorUsername, postId) {
    if (authorUsername !== currentUser.username) return;
    const titleInput = document.getElementById(`edit-title-${postId}`);
    const contentInput = document.getElementById(`edit-content-${postId}`);
    const imageInput = document.getElementById(`edit-image-${postId}`);
    
    if (!titleInput || !contentInput) return;
    
    const newTitle = titleInput.value.trim();
    const newContent = contentInput.value.trim();
    
    if (!newTitle || !newContent) {
        alert("El título y el contenido no pueden estar vacíos.");
        return;
    }
    
    const postIndex = currentUser.blogPosts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        const savePost = (imageBase64) => {
            currentUser.blogPosts[postIndex].title = newTitle;
            currentUser.blogPosts[postIndex].content = newContent;
            if (imageBase64 !== undefined) {
                currentUser.blogPosts[postIndex].image = imageBase64;
            }
            users[currentUserIndex] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
            renderBlog();
        };

        if (imageInput && imageInput.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                savePost(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
        } else {
            savePost(undefined);
        }
    }
};

window.deletePost = function(authorUsername, postId) {
    if (authorUsername !== currentUser.username) return;
    if (confirm("¿Estás seguro de eliminar esta publicación?")) {
        const postIndex = currentUser.blogPosts.findIndex(p => p.id === postId);
        if (postIndex !== -1) {
            currentUser.blogPosts.splice(postIndex, 1);
            users[currentUserIndex] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
            renderBlog();
        }
    }
};
