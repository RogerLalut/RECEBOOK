// Proteger la ruta
const sessionUsername = localStorage.getItem('session');
if (!sessionUsername) {
    window.location.href = 'login.html';
}

if (sessionUsername === 'ADMIN') {
    document.addEventListener('DOMContentLoaded', () => {
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) {
            navLinks.innerHTML = `
                <button class="nav-btn btn-outline" style="background:transparent; border: 2px solid #ff6b6b; color: #ff6b6b; padding: 0.5rem 1.5rem; cursor: pointer;" onclick="window.location.href='admin.html'">Panel Admin</button>
                <button class="nav-btn submit-btn" style="padding: 0.5rem 1.5rem;" onclick="logout()">Cerrar Sesión</button>
            `;
        }
    });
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
const globalFeed = document.getElementById('global-feed');

function renderGlobalFeed() {
    globalFeed.innerHTML = '';
    users = JSON.parse(localStorage.getItem('users')) || []; // Recargar para tener datos frescos
    
    let allPosts = [];
    
    // Extraer todas las publicaciones de todos los usuarios
    users.forEach(user => {
        if (user.blogPosts) {
            user.blogPosts.forEach(post => {
                allPosts.push({
                    ...post,
                    author: user.username,
                    authorName: (user.nombres + ' ' + user.apellidos).trim() || user.username,
                    authorPic: user.profilePic
                });
            });
        }
    });
    
    // Ordenar por timestamp (más nuevo primero)
    allPosts.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    
    if (allPosts.length === 0) {
        globalFeed.innerHTML = '<p style="text-align:center; color:#b2bec3;">Aún no hay recetas publicadas. ¡Sé el primero en compartir una desde tu perfil!</p>';
        return;
    }
    
    allPosts.forEach(post => {
        const div = document.createElement('div');
        div.className = 'blog-post';
        div.id = `post-${post.id}`;
        
        // Calcular promedio de puntuación
        let averageRating = 0;
        if (post.ratings && post.ratings.length > 0) {
            const sum = post.ratings.reduce((acc, curr) => acc + curr.score, 0);
            averageRating = (sum / post.ratings.length).toFixed(1);
        }
        
        let imgHtml = '';
        if (post.image) {
            imgHtml = `<img src="${post.image}" alt="Foto receta" style="width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 16px; margin: 1.5rem 0; box-shadow: 0 8px 20px rgba(0,0,0,0.08);">`;
        }
        
        let commentsHtml = '';
        if (post.comments && post.comments.length > 0) {
            commentsHtml = '<div style="margin-top: 1.5rem; background: #fdfbf7; border-radius: 16px; padding: 1.5rem;">';
            commentsHtml += '<h5 style="color: #2d3436; margin-bottom: 1rem; font-size: 0.9rem;">Comentarios:</h5>';
            post.comments.forEach(c => {
                commentsHtml += `<div style="margin-bottom: 0.8rem; padding-bottom: 0.8rem; border-bottom: 1px solid rgba(0,0,0,0.05);"><strong style="color: #ff6b6b;">@${c.user}</strong> <span style="color: #636e72; font-size: 0.95rem;">${c.text}</span></div>`;
            });
            commentsHtml += '</div>';
        }
        
        const currentUserObj = users.find(u => u.username === sessionUsername) || {};
        const isAdmin = sessionUsername === 'ADMIN';
        const isSelf = post.author === sessionUsername;
        const isFollowing = (currentUserObj.following || []).includes(post.author);
        
        let followBtnHtml = '';
        if (!isSelf && !isAdmin) {
            if (isFollowing) {
                followBtnHtml = `<button onclick="toggleFollow('${post.author}')" style="background:#f1f2f6; color:#636e72; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600;">Siguiendo</button>`;
            } else {
                followBtnHtml = `<button onclick="toggleFollow('${post.author}')" style="background:#ff6b6b; color:white; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600;">Seguir</button>`;
            }
        }

        let actionsHtml = '';
        if (isSelf || isAdmin) {
            actionsHtml = `
                <button onclick="editPost('${post.author}', '${post.id}')" style="background:#feca57; color:#2d3436; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600; margin-left: 0.5rem;">Editar</button>
                <button onclick="deletePost('${post.author}', '${post.id}')" style="background:#ff6b6b; color:white; border:none; padding:0.3rem 0.8rem; border-radius:50px; font-size:0.8rem; cursor:pointer; font-weight:600; margin-left: 0.5rem;">Eliminar</button>
            `;
        }

        div.innerHTML = `
            <div class="post-header" style="display:flex; align-items:center; gap:1rem; margin-bottom:1.5rem;">
                <img src="${post.authorPic || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23ccc\'><path d=\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\'/></svg>'}" style="width:45px; height:45px; border-radius:50%; object-fit:cover; border:2px solid #ff6b6b; box-shadow: 0 4px 10px rgba(255,107,107,0.2);">
                <div style="flex:1;">
                    <span style="font-weight:800; color:#2d3436; display:flex; align-items:center; gap:0.5rem; font-size:1.1rem;">${post.authorName} ${followBtnHtml} ${actionsHtml}</span>
                    <span class="post-date" style="font-size:0.8rem; color: #b2bec3;">@${post.author} • ${post.date}</span>
                </div>
                <div style="text-align:right; background: #fff0ea; padding: 0.5rem 1rem; border-radius: 50px;">
                    <span style="color:#ff6b6b; font-weight:800; font-size:1.1rem;">⭐ ${averageRating || 'Nuevo'}</span>
                    <span style="font-size:0.8rem; color:#636e72; margin-left: 0.5rem;">(${post.ratings ? post.ratings.length : 0} votos)</span>
                </div>
            </div>
            
            <h4 style="font-size:1.8rem; font-weight:800; color:#2d3436; margin-bottom:1rem; line-height: 1.2;">${post.title || 'Receta sin título'}</h4>
            <p class="post-content" style="color: #636e72; font-size: 1.05rem; line-height: 1.8;">${post.content}</p>
            ${imgHtml}
            
            <div style="margin-top:2rem; display:flex; gap:1rem; align-items:center;">
                <select id="rate-${post.id}" style="padding:0.6rem; border-radius:50px; border:2px solid #dfe6e9; background: white; outline:none; cursor:pointer; font-weight: 600; color: #2d3436;">
                    <option value="">Valora esta receta</option>
                    <option value="5">⭐⭐⭐⭐⭐ Excelente</option>
                    <option value="4">⭐⭐⭐⭐ Muy Bueno</option>
                    <option value="3">⭐⭐⭐ Bueno</option>
                    <option value="2">⭐⭐ Regular</option>
                    <option value="1">⭐ Malo</option>
                </select>
                <button onclick="ratePost('${post.author}', '${post.id}')" class="submit-btn" style="padding:0.6rem 1.5rem; font-size:0.9rem; flex:none; margin:0;">Puntuar</button>
            </div>
            
            ${commentsHtml}
            
            <div style="margin-top:1.5rem; display:flex; gap:0.8rem;">
                <input type="text" id="comment-${post.id}" placeholder="Escribe un comentario..." style="flex:1; padding:0.8rem 1.2rem; border-radius:50px; border:2px solid #dfe6e9; outline:none; font-size: 0.95rem; background: #fdfbf7;">
                <button onclick="addComment('${post.author}', '${post.id}')" class="submit-btn" style="padding:0.8rem 1.8rem; font-size:0.95rem; flex:none; margin:0; box-shadow: 0 4px 15px rgba(255, 107, 107, 0.2);">Enviar</button>
            </div>
        `;
        globalFeed.appendChild(div);
    });
}

function addComment(authorUsername, postId) {
    const input = document.getElementById(`comment-${postId}`);
    const text = input.value.trim();
    if (!text) return;
    
    const authorIndex = users.findIndex(u => u.username === authorUsername);
    if (authorIndex !== -1) {
        const postIndex = users[authorIndex].blogPosts.findIndex(p => p.id === postId);
        if (postIndex !== -1) {
            if (!users[authorIndex].blogPosts[postIndex].comments) {
                users[authorIndex].blogPosts[postIndex].comments = [];
            }
            users[authorIndex].blogPosts[postIndex].comments.push({
                user: sessionUsername,
                text: text
            });
            localStorage.setItem('users', JSON.stringify(users));
            renderGlobalFeed(); 
        }
    }
}

function ratePost(authorUsername, postId) {
    const select = document.getElementById(`rate-${postId}`);
    const score = parseInt(select.value);
    if (!score) return;
    
    const authorIndex = users.findIndex(u => u.username === authorUsername);
    if (authorIndex !== -1) {
        const postIndex = users[authorIndex].blogPosts.findIndex(p => p.id === postId);
        if (postIndex !== -1) {
            if (!users[authorIndex].blogPosts[postIndex].ratings) {
                users[authorIndex].blogPosts[postIndex].ratings = [];
            }
            
            // Reemplazar el voto si el usuario ya votó
            const existingRatingIndex = users[authorIndex].blogPosts[postIndex].ratings.findIndex(r => r.user === sessionUsername);
            if (existingRatingIndex !== -1) {
                users[authorIndex].blogPosts[postIndex].ratings[existingRatingIndex].score = score;
            } else {
                users[authorIndex].blogPosts[postIndex].ratings.push({
                    user: sessionUsername,
                    score: score
                });
            }
            
            localStorage.setItem('users', JSON.stringify(users));
            renderGlobalFeed(); 
            alert('¡Gracias por evaluar esta receta!');
        }
    }
}

// Inicializar
renderGlobalFeed();

function toggleFollow(authorUsername) {
    const userIndex = users.findIndex(u => u.username === sessionUsername);
    if (userIndex !== -1) {
        if (!users[userIndex].following) {
            users[userIndex].following = [];
        }
        
        const followIndex = users[userIndex].following.indexOf(authorUsername);
        if (followIndex !== -1) {
            // Unfollow
            users[userIndex].following.splice(followIndex, 1);
        } else {
            // Follow
            users[userIndex].following.push(authorUsername);
        }
        
        localStorage.setItem('users', JSON.stringify(users));
        renderGlobalFeed(); // Refrescar feed para actualizar botones
    }
}

window.editPost = function(authorUsername, postId) {
    const authorIndex = users.findIndex(u => u.username === authorUsername);
    if (authorIndex !== -1) {
        const postIndex = users[authorIndex].blogPosts.findIndex(p => p.id === postId);
        if (postIndex !== -1) {
            const post = users[authorIndex].blogPosts[postIndex];
            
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
                            <button onclick="renderGlobalFeed()" class="clear-btn" style="padding: 0.6rem 1.5rem; font-size: 0.9rem;">Cancelar</button>
                        </div>
                    </div>
                `;
                document.getElementById(`edit-title-${postId}`).value = post.title || '';
                document.getElementById(`edit-content-${postId}`).value = post.content || '';
            }
        }
    }
};

window.saveEdit = function(authorUsername, postId) {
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
    
    const authorIndex = users.findIndex(u => u.username === authorUsername);
    if (authorIndex !== -1) {
        const postIndex = users[authorIndex].blogPosts.findIndex(p => p.id === postId);
        if (postIndex !== -1) {
            const savePost = (imageBase64) => {
                users[authorIndex].blogPosts[postIndex].title = newTitle;
                users[authorIndex].blogPosts[postIndex].content = newContent;
                if (imageBase64 !== undefined) {
                    users[authorIndex].blogPosts[postIndex].image = imageBase64;
                }
                localStorage.setItem('users', JSON.stringify(users));
                renderGlobalFeed();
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
    }
};

window.deletePost = function(authorUsername, postId) {
    if (confirm("¿Estás seguro de eliminar esta publicación?")) {
        const authorIndex = users.findIndex(u => u.username === authorUsername);
        if (authorIndex !== -1) {
            const postIndex = users[authorIndex].blogPosts.findIndex(p => p.id === postId);
            if (postIndex !== -1) {
                users[authorIndex].blogPosts.splice(postIndex, 1);
                localStorage.setItem('users', JSON.stringify(users));
                renderGlobalFeed();
            }
        }
    }
};
