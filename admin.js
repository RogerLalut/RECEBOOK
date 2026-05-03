// Proteger la ruta
const session = localStorage.getItem('session');
if (session !== 'ADMIN') {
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

function validarRut(rut) {
    let valor = rut.replace(/\./g, '').replace(/\-/g, '');
    let cuerpo = valor.slice(0, -1);
    let dv = valor.slice(-1).toUpperCase();
    
    if (cuerpo.length < 7) { return false; }
    
    let suma = 0;
    let multiplo = 2;
    
    for (let i = 1; i <= cuerpo.length; i++) {
        let index = multiplo * valor.charAt(cuerpo.length - i);
        suma = suma + index;
        if (multiplo < 7) { multiplo = multiplo + 1; } else { multiplo = 2; }
    }
    
    let dvEsperado = 11 - (suma % 11);
    dv = (dv == 'K') ? 10 : dv;
    dv = (dv == 0) ? 11 : dv;
    
    if (dvEsperado != dv) { return false; }
    return true;
}

const tbody = document.getElementById('users-tbody');
const modal = document.getElementById('user-modal');
const modalForm = document.getElementById('modal-form');
const modalTitle = document.getElementById('modal-title');

function renderTable() {
    tbody.innerHTML = '';
    users.forEach((user, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.username}</td>
            <td>${user.nombres}</td>
            <td>${user.apellidos}</td>
            <td>${user.rut}</td>
            <td>${user.email}</td>
            <td class="action-cell">
                <button class="action-btn edit-btn" onclick="openEditModal(${index})">Editar</button>
                <button class="action-btn delete-btn" onclick="deleteUser(${index})">Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openCreateModal() {
    modalTitle.textContent = 'Crear Usuario';
    document.getElementById('edit-index').value = '-1';
    modalForm.reset();
    document.getElementById('m-username').disabled = false;
    modal.classList.remove('hidden');
}

function openEditModal(index) {
    modalTitle.textContent = 'Editar Usuario';
    document.getElementById('edit-index').value = index;
    const user = users[index];
    
    document.getElementById('m-username').value = user.username;
    document.getElementById('m-username').disabled = true; // Evitar cambio de username
    document.getElementById('m-nombres').value = user.nombres || '';
    document.getElementById('m-apellidos').value = user.apellidos || '';
    document.getElementById('m-rut').value = user.rut || '';
    document.getElementById('m-email').value = user.email || '';
    document.getElementById('m-password').value = user.password || '';
    
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
}

modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const index = parseInt(document.getElementById('edit-index').value);
    const username = document.getElementById('m-username').value;
    const nombres = document.getElementById('m-nombres').value;
    const apellidos = document.getElementById('m-apellidos').value;
    const rut = document.getElementById('m-rut').value;
    const email = document.getElementById('m-email').value;
    const password = document.getElementById('m-password').value;
    
    if (!validarRut(rut)) {
        alert("El RUT ingresado no es válido.");
        return;
    }
    
    if (index === -1) {
        // Create
        if (users.find(u => u.username === username)) {
            alert("El usuario ya existe.");
            return;
        }
        users.push({ username, nombres, apellidos, rut, email, password, role: 'user', profilePic: '', blogPosts: [] });
    } else {
        // Edit
        users[index] = { ...users[index], nombres, apellidos, rut, email, password };
    }
    
    localStorage.setItem('users', JSON.stringify(users));
    closeModal();
    renderTable();
});

function deleteUser(index) {
    if(confirm(`¿Estás seguro de eliminar al usuario ${users[index].username}?`)) {
        users.splice(index, 1);
        localStorage.setItem('users', JSON.stringify(users));
        renderTable();
    }
}

// Render inicial
renderTable();
