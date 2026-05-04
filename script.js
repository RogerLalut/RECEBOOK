let currentMode = 'register'; // 'register' o 'login'

const form = document.getElementById('auth-form');
const submitBtn = document.getElementById('submit-btn');
const tabs = document.querySelectorAll('.tab');
const messageBox = document.getElementById('message');
const registerFields = document.querySelectorAll('.register-only');
const registerInputs = document.querySelectorAll('.register-only input');

function calculateAge(dobString) {
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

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

function switchTab(mode) {
    currentMode = mode;
    
    // Actualizar estilos de las pestañas
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    if(mode === 'register') {
        tabs[0].classList.add('active');
        registerFields.forEach(field => field.classList.remove('hidden'));
        registerInputs.forEach(input => input.setAttribute('required', 'true'));
        submitBtn.textContent = 'Registrarse';
    } else {
        tabs[1].classList.add('active');
        registerFields.forEach(field => field.classList.add('hidden'));
        registerInputs.forEach(input => input.removeAttribute('required'));
        submitBtn.textContent = 'Iniciar Sesión';
    }
    
    // Limpiar formulario y mensajes
    form.reset();
    showMessage('', '');
}

function showMessage(text, type) {
    if(!text) {
        messageBox.classList.add('hidden');
        return;
    }
    
    messageBox.textContent = text;
    messageBox.className = `message ${type}`;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (currentMode === 'register') {
        const nombres = document.getElementById('nombres').value;
        const apellidos = document.getElementById('apellidos').value;
        const rut = document.getElementById('rut').value;
        const email = document.getElementById('email').value;
        const dob = document.getElementById('dob').value;
        
        // Validar campos de texto (además de required de html)
        if (!nombres.trim() || !apellidos.trim()) {
            showMessage('Por favor ingresa nombres y apellidos válidos.', 'error');
            return;
        }

        // Validar edad
        if (calculateAge(dob) < 18) {
            showMessage('Debes ser mayor de 18 años para registrarte.', 'error');
            return;
        }
        
        // Validar RUT
        if (!validarRut(rut)) {
            showMessage('El RUT ingresado no es válido.', 'error');
            return;
        }
        
        // Simular registro guardando en localStorage (modo simplificado para frontend)
        let users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Ensure users is an array (migration path if it was previously an object)
        if (!Array.isArray(users)) {
            users = [];
        }
        
        const existingUser = users.find(u => u.username === username);
        
        if (existingUser) {
            showMessage('La cuenta ya existe. Redirigiendo a inicio de sesión...', 'error');
            setTimeout(() => {
                switchTab('login');
            }, 1500);
            return;
        }
        
        users.push({ username, nombres, apellidos, rut, email, dob, password, role: 'user', profilePic: '', blogPosts: [] });
        localStorage.setItem('users', JSON.stringify(users));
        
        showMessage('¡Registro exitoso! Redirigiendo a inicio de sesión...', 'success');
        setTimeout(() => {
            switchTab('login');
        }, 1500);
        
    } else if (currentMode === 'login') {
        // Validación simulada de usuario/administrador
        let users = JSON.parse(localStorage.getItem('users')) || [];
        
        if (!Array.isArray(users)) {
            users = [];
        }

        if (username === 'ADMIN' && password === 'ADMIN') {
            showMessage('¡Bienvenido Administrador! Iniciando sesión...', 'success');
            localStorage.setItem('session', 'ADMIN');
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1000);
        } else {
            const foundUser = users.find(u => u.username === username && u.password === password);
            if (foundUser) {
                showMessage(`¡Bienvenido ${foundUser.nombres}! Iniciando sesión...`, 'success');
                localStorage.setItem('session', username);
                setTimeout(() => {
                    window.location.href = 'feed.html';
                }, 1000);
            } else {
                showMessage('Credenciales incorrectas.', 'error');
            }
        }
    }
});

const togglePasswordBtn = document.getElementById('toggle-password');
const passwordInput = document.getElementById('password');

if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        togglePasswordBtn.textContent = type === 'password' ? '👁️' : '🙈';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.hash === '#login') {
        switchTab('login');
    }
});
