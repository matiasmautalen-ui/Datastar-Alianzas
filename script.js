import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, doc, setDoc, getDocs, updateDoc, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Real Datastar Vendors
const vendorsData = [
    {
        id: 'oracle',
        name: 'Oracle',
        icon: 'fa-solid fa-database', 
        level: 'Gold Partner',
        revenueTarget: 3000000,
        mdfFunds: 80000,
        fyEnd: 'Mayo'
    },
    {
        id: 'hpe',
        name: 'HPE',
        icon: 'fa-solid fa-server',
        level: 'Elite Partner',
        revenueTarget: 4500000,
        mdfFunds: 120000,
        fyEnd: 'Octubre'
    },
    {
        id: 'microsoft',
        name: 'Microsoft',
        icon: 'fa-brands fa-microsoft',
        level: 'Cloud Solution Provider',
        revenueTarget: 2000000,
        mdfFunds: 50000,
        fyEnd: 'Junio'
    },
    {
        id: 'dell',
        name: 'DELL Technologies',
        icon: 'fa-solid fa-laptop',
        level: 'Titanium Partner',
        revenueTarget: 3500000,
        mdfFunds: 90000,
        fyEnd: 'Enero'
    },
    {
        id: 'fortinet',
        name: 'Fortinet',
        icon: 'fa-solid fa-shield-halved',
        level: 'Advanced Partner',
        revenueTarget: 1500000,
        mdfFunds: 35000,
        fyEnd: 'Diciembre'
    },
    {
        id: 'huawei',
        name: 'Huawei',
        icon: 'fa-solid fa-network-wired',
        level: 'Partner of the Year',
        revenueTarget: 2500000,
        mdfFunds: 60000,
        fyEnd: 'Diciembre'
    },
    {
        id: 'vmware',
        name: 'VMWare',
        icon: 'fa-solid fa-cloud',
        level: 'Principal Partner',
        revenueTarget: 1800000,
        mdfFunds: 40000,
        fyEnd: 'Octubre'
    },
    {
        id: 'f5',
        name: 'F5 Networks',
        icon: 'fa-solid fa-shield-virus',
        level: 'Gold Partner',
        revenueTarget: 1200000,
        mdfFunds: 25000,
        fyEnd: 'Septiembre'
    },
    {
        id: 'proofpoint',
        name: 'Proofpoint',
        icon: 'fa-solid fa-user-shield',
        level: 'Strategic Alliance',
        revenueTarget: 800000,
        mdfFunds: 15000,
        fyEnd: 'Diciembre'
    },
    {
        id: 'cisco',
        name: 'Cisco Partner',
        icon: 'fa-solid fa-diagram-project',
        level: 'Premier Partner',
        revenueTarget: 2200000,
        mdfFunds: 45000,
        fyEnd: 'Julio'
    },
    {
        id: 'ibm',
        name: 'IBM',
        icon: 'fa-solid fa-microchip',
        level: 'Platinum Business Partner',
        revenueTarget: 2800000,
        mdfFunds: 55000,
        fyEnd: 'Diciembre'
    },
    {
        id: 'lenovo',
        name: 'Lenovo',
        icon: 'fa-solid fa-laptop-code',
        level: 'Infrastructure Partner',
        revenueTarget: 1900000,
        mdfFunds: 30000,
        fyEnd: 'Marzo'
    }
];

let currentVendorId = null;

// DOM Elements
const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('toggleBtn');
const mobileToggle = document.getElementById('mobileToggle');
const partnerList = document.getElementById('partnerList');
const contentWrapper = document.getElementById('contentWrapper');

// Modal Elements
const editModal = document.getElementById('editModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const editForm = document.getElementById('editForm');

// Initialize Application
window.init = function() {
    let uName = 'Matías';
    let uSurname = '';
    let uEmail = 'matias@datastar.com.ar';
    let uRole = 'admin';

    if (window.CURRENT_USER) {
        uName = window.CURRENT_USER.name;
        uSurname = window.CURRENT_USER.surname;
        uEmail = window.CURRENT_USER.email;
        uRole = window.CURRENT_USER.role;
    } else {
        // Fallback for when page refreshes if Firebase is misconfigured
        uName = localStorage.getItem('DATASTAR_USER_NAME') || uName;
        uSurname = localStorage.getItem('DATASTAR_USER_SURNAME') || uSurname;
        uEmail = localStorage.getItem('DATASTAR_USER_EMAIL') || uEmail;
    }
    
    document.getElementById('userNameDisplay').textContent = uName;
    document.getElementById('dropName').textContent = `${uName} ${uSurname}`.trim();
    document.getElementById('dropEmail').textContent = uEmail;
    
    const avImg = document.getElementById('userAvatarImg');
    if(avImg) {
        const init1 = uName ? uName.charAt(0).toUpperCase() : 'M';
        const init2 = uSurname ? uSurname.charAt(0).toUpperCase() : '';
        avImg.textContent = init1 + init2;
    }

    let dropdownHtml = '';
    if(uRole === 'admin') {
        dropdownHtml += `
            <div class="dropdown-item" onclick="openAdminModal()">
                <div class="icon-wrap" style="background: var(--warning); color: black;"><i class="fa-solid fa-users-gear"></i></div>
                <span style="color: var(--warning); font-weight: bold;">Gestión de Accesos</span>
            </div>
            <div class="dropdown-divider"></div>
        `;
    }
    dropdownHtml += `
        <div class="dropdown-item" onclick="openChangePinModal()">
            <div class="icon-wrap"><i class="fa-solid fa-key"></i></div>
            <span>Cambiar PIN</span>
        </div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item danger" onclick="logoutApp()">
            <div class="icon-wrap"><i class="fa-solid fa-right-from-bracket"></i></div>
            <span>Cerrar Sesión</span>
        </div>
    `;
    const dropBody = document.getElementById('dropdownBody');
    if(dropBody) dropBody.innerHTML = dropdownHtml;

    renderSidebar();
    setupEventListeners();
}

// ------------------------------
// User Profile Actions
// ------------------------------
window.toggleProfileDropdown = function() {
    document.getElementById('profileDropdown').classList.toggle('active');
}

// Cerrar dropdown si se hace click afuera
document.addEventListener('click', (e) => {
    const profileBtn = document.getElementById('userProfileBtn');
    const dropdown = document.getElementById('profileDropdown');
    if(profileBtn && dropdown && !profileBtn.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

window.logoutApp = function() {
    document.getElementById('profileDropdown').classList.remove('active');
    appContainer.style.display = 'none';
    authWrapper.style.display = 'flex';
    authWrapper.style.opacity = '1';
    
    // Vaciar el tablero del PIN por seguridad
    mainPinInputs.forEach(input => input.value = '');
    pinError.classList.remove('show');
    
    showAuthView('viewWelcome');
}

window.openChangePinModal = function() {
    document.getElementById('profileDropdown').classList.remove('active');
    document.getElementById('cpCurrent').value = '';
    document.getElementById('cpNew').value = '';
    document.getElementById('cpConfirm').value = '';
    document.getElementById('cpError').classList.remove('show');
    document.getElementById('changePinModal').classList.add('active');
}

window.closeChangePinModal = function() {
    document.getElementById('changePinModal').classList.remove('active');
}

document.getElementById('changePinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const curr = document.getElementById('cpCurrent').value;
    const n1 = document.getElementById('cpNew').value;
    const n2 = document.getElementById('cpConfirm').value;
    const err = document.getElementById('cpError');
    
    if(curr !== SECRET_PIN) {
        err.textContent = "El PIN actual es incorrecto";
        err.classList.add('show');
        return;
    }
    if(n1.length !== 6 || n2.length !== 6) {
        err.textContent = "El PIN debe tener 6 dígitos";
        err.classList.add('show');
        return;
    }
    if(n1 !== n2) {
        err.textContent = "Los nuevos PINs no coinciden";
        err.classList.add('show');
        return;
    }
    
    SECRET_PIN = n1;
    localStorage.setItem('DATASTAR_PIN', n1);
    
    closeChangePinModal();
    const btn = document.getElementById('userProfileBtn');
    btn.style.boxShadow = "0 0 15px var(--success)";
    setTimeout(() => btn.style.boxShadow = "none", 1000);
});

// Render the sidebar menu
function renderSidebar() {
    partnerList.innerHTML = '';
    vendorsData.forEach(vendor => {
        const li = document.createElement('li');
        li.className = `partner-item ${vendor.id === currentVendorId ? 'active' : ''}`;
        li.onclick = () => selectVendor(vendor.id);
        
        li.innerHTML = `
            <div class="partner-icon">
                <i class="${vendor.icon}"></i>
            </div>
            <span class="partner-name">${vendor.name}</span>
        `;
        partnerList.appendChild(li);
    });
}

// Handle Vendor Selection
function selectVendor(id) {
    currentVendorId = id;
    renderSidebar(); // Update active class
    
    if(window.innerWidth <= 768) {
        sidebar.classList.remove('open');
    }

    const vendor = vendorsData.find(v => v.id === id);
    if (!vendor) return;

    // Formatting numbers to USD currency
    const formatCurrency = (num) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num);
    };

    // Build the Dashboard HTML
    contentWrapper.innerHTML = `
        <div class="vendor-dashboard">
            <div class="dashboard-header">
                <div class="vendor-info">
                    <div class="vendor-logo-large">
                        <i class="${vendor.icon}"></i>
                    </div>
                    <div class="vendor-title">
                        <h2>${vendor.name}</h2>
                        <p>ID Alianza: ${vendor.id.toUpperCase()} • Gestionando información del partner</p>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="openEditModal('${vendor.id}')">
                    <i class="fa-solid fa-pen-to-square"></i> Editar Información
                </button>
            </div>

            <div class="cards-grid">
                <div class="metric-card">
                    <div class="card-icon">
                        <i class="fa-solid fa-medal"></i>
                    </div>
                    <span class="card-title">Nivel de Alianza</span>
                    <span class="card-value">${vendor.level}</span>
                </div>
                
                <div class="metric-card">
                    <div class="card-icon warning">
                        <i class="fa-solid fa-chart-line"></i>
                    </div>
                    <span class="card-title">Revenue Target</span>
                    <span class="card-value">${formatCurrency(vendor.revenueTarget)}</span>
                </div>

                <div class="metric-card">
                    <div class="card-icon success">
                        <i class="fa-solid fa-sack-dollar"></i>
                    </div>
                    <span class="card-title">Fondos MDF Disponibles</span>
                    <span class="card-value">${formatCurrency(vendor.mdfFunds)}</span>
                </div>

                <div class="metric-card">
                    <div class="card-icon success">
                        <i class="fa-solid fa-calendar-check"></i>
                    </div>
                    <span class="card-title">Cierre Año Fiscal</span>
                    <span class="card-value" style="font-size: 1.5rem;">${vendor.fyEnd}</span>
                </div>
            </div>
        </div>
    `;
}

// Setup Event Listeners
function setupEventListeners() {
    // Sidebar Desktop Toggle
    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });

    // Mobile Sidebar Toggle
    mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Modal close events
    closeModal.addEventListener('click', closeEditModal);
    cancelBtn.addEventListener('click', closeEditModal);
    
    // Form Submit
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveVendorInfo();
    });
}

// Open Modal and populate data
window.openEditModal = function(id) {
    const vendor = vendorsData.find(v => v.id === id);
    if(!vendor) return;

    document.getElementById('editVendorId').value = vendor.id;
    document.getElementById('editLevel').value = vendor.level;
    document.getElementById('editRevenue').value = vendor.revenueTarget;
    document.getElementById('editMdf').value = vendor.mdfFunds;
    document.getElementById('editFyEnd').value = vendor.fyEnd;

    editModal.classList.add('active');
};

// Close Modal
function closeEditModal() {
    editModal.classList.remove('active');
}

// Save logic
function saveVendorInfo() {
    const id = document.getElementById('editVendorId').value;
    const vendorIndex = vendorsData.findIndex(v => v.id === id);
    
    if (vendorIndex > -1) {
        vendorsData[vendorIndex].level = document.getElementById('editLevel').value;
        vendorsData[vendorIndex].revenueTarget = Number(document.getElementById('editRevenue').value);
        vendorsData[vendorIndex].mdfFunds = Number(document.getElementById('editMdf').value);
        vendorsData[vendorIndex].fyEnd = document.getElementById('editFyEnd').value;

        closeEditModal();
        selectVendor(id); // re-render main content
        
        // Simulating save feedback
        setTimeout(() => {
            alert('¡Información actualizada con éxito!');
        }, 100);
    }
}

// Start app / Security Layer
// ----------------------------------------------------
// CREDENCIALES DE EMAILJS
// ----------------------------------------------------
const EMAILJS_PUBLIC_KEY  = "L1h-iLpbN-VnET68e"; 
const EMAILJS_SERVICE_ID  = "service_n2vqxnm"; 
const EMAILJS_TEMPLATE_ID = "template_ia3cigq";

// Inicializar EmailJS seguro
emailjs.init(EMAILJS_PUBLIC_KEY);

const firebaseConfig = {
  apiKey: "AIzaSyCV1fbPb5TulOoNnidslcPDB2MgrVVQk8E",
  authDomain: "datastar-alianzas.firebaseapp.com",
  projectId: "datastar-alianzas",
  storageBucket: "datastar-alianzas.firebasestorage.app",
  messagingSenderId: "987433591089",
  appId: "1:987433591089:web:43417573bfe304439e1010",
  measurementId: "G-7XB2MT48JF"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Variables Globales
window.CURRENT_USER = null;
let SECRET_PIN = localStorage.getItem('DATASTAR_PIN') || '250577'; 

const authWrapper = document.getElementById('authWrapper');
const appContainer = document.getElementById('appContainer');

// State Elements
const allAuthViews = document.querySelectorAll('.auth-view');

// PIN Login boxes
const mainPinInputs = document.querySelectorAll('#pinInputs .pin-box');
const pinError = document.getElementById('pinError');

// Registration boxes
const newPinInputs = document.querySelectorAll('.new-pin');
const confPinInputs = document.querySelectorAll('.conf-pin');
const newPinError = document.getElementById('newPinError');

// View management
window.showAuthView = function(viewId) {
    allAuthViews.forEach(v => v.classList.remove('active'));
    
    const target = document.getElementById(viewId);
    if(target) target.classList.add('active');
    
    if(viewId === 'viewPinEntry') {
        setTimeout(() => mainPinInputs[0].focus(), 400);
    } else if (viewId === 'viewEmailRequest') {
        setTimeout(() => document.getElementById('regName').focus(), 400);
    } else if (viewId === 'viewNewPin') {
        setTimeout(() => newPinInputs[0].focus(), 400);
    }
}

// Interceptar "Magic Links"
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if(params.get('setup') === 'true') {
        // Atrapar datos de la URL generada por el correo y guardarlos temporalmente
        const pName = params.get('name');
        const pSurname = params.get('surname');
        const pEmail = params.get('email');
        
        if (pName) localStorage.setItem('TMP_NAME', pName);
        if (pSurname) localStorage.setItem('TMP_SURNAME', pSurname);
        if (pEmail) localStorage.setItem('TMP_EMAIL', pEmail);
        
        showAuthView('viewNewPin');
    }
});

// Setup Input Listeners for a given group of PIN boxes
function attachPinListeners(inputs, onComplete, onTyping) {
    inputs.forEach((input, index) => {
        input.addEventListener('input', (e) => {
            if (e.target.value.length === 1 && index < inputs.length - 1) {
                inputs[index + 1].focus();
            }
            if(onTyping) onTyping();
            
            // Check completion
            const val = Array.from(inputs).map(i => i.value).join('');
            if (val.length === 6 && onComplete) {
                onComplete(val);
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                inputs[index - 1].focus();
            }
        });
    });
}

// 1. Submit Registration Logic (Name, Surname, Email) -> Validar Dominio -> Dispatch Magic Link
document.getElementById('emailForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('domainError').classList.remove('show');
    
    const name = document.getElementById('regName').value;
    const surname = document.getElementById('regSurname').value;
    const email = document.getElementById('regEmail').value.trim();
    
    // Validar Dominio
    if(!email.toLowerCase().endsWith('@datastar.com.ar')) {
        document.getElementById('domainError').classList.add('show');
        return;
    }

    const submitBtn = document.getElementById('btnSendEmail');
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;

    // Crear Magic Link incrustando la información de identidad (Stateless transfer)
    const encodedName = encodeURIComponent(name);
    const encodedSurname = encodeURIComponent(surname);
    const encodedEmail = encodeURIComponent(email);
    const magicLink = window.location.origin + window.location.pathname + `?setup=true&name=${encodedName}&surname=${encodedSurname}&email=${encodedEmail}`;

    // Preparar objeto de envío de EmailJS
    const templateParams = {
        user_name: name,
        user_surname: surname,
        user_email: email,
        magic_link: magicLink
    };

    // Ejecución Real del Email
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(() => {
            console.log("Magic Link enviado.");
            submitBtn.innerHTML = 'Verificar y Enviar Enlace';
            submitBtn.disabled = false;
            showAuthView('viewEmailSent');
        })
        .catch((error) => {
            console.error('FAILED...', error);
            alert("Error al enviar el correo. Revisa en el dashboard de EmailJS si configuraste el recuadro 'To Email' colocando {{user_email}}.");
            submitBtn.innerHTML = 'Verificar y Enviar Enlace';
            submitBtn.disabled = false;
        });
});

// 2. Login verification interactuando con la Base de Datos Mundial Firestore
window.checkLoginPin = async function(enteredPin) {
    if (firebaseConfig.apiKey === "TU_FIREBASE_API_KEY") {
        // Fallback local dummy if Firebase is not yet configured by the user
        if (enteredPin === SECRET_PIN) {
            window.CURRENT_USER = { name: "Usuario", surname: "Local", email: "admin@local", role: "admin", status: "approved" };
            authWrapper.style.opacity = '0';
            setTimeout(() => {
                authWrapper.style.display = 'none';
                appContainer.style.display = 'flex';
                window.init();
            }, 400);
            return;
        }
        pinError.classList.add('show');
        return;
    }

    try {
        const q = query(collection(db, "datastar_users"), where("pin", "==", enteredPin));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            pinError.classList.add('show');
            setTimeout(() => {
                mainPinInputs.forEach(input => input.value = '');
                mainPinInputs[0].focus();
            }, 300);
            return;
        }

        const userDoc = querySnapshot.docs[0].data();

        if (userDoc.status === 'pending') {
            showAuthView('viewPending');
            mainPinInputs.forEach(input => input.value = '');
        } else if (userDoc.status === 'rejected') {
            alert("Acceso Denegado: El Administrador ha rechazado tu solicitud corporativa.");
            mainPinInputs.forEach(input => input.value = '');
        } else {
            // Approved User
            window.CURRENT_USER = userDoc;
            pinError.classList.remove('show');
            authWrapper.style.opacity = '0';
            setTimeout(() => {
                authWrapper.style.display = 'none';
                appContainer.style.display = 'flex';
                window.init();
            }, 400);
        }
    } catch (error) {
        console.error("Error conectando a Firebase:", error);
        alert("Error crítico conectando a la base de datos mundial.");
    }
}

// 3. Set New PIN via Magic Link
window.handleSetNewPin = async function() {
    const val1 = Array.from(newPinInputs).map(i => i.value).join('');
    const val2 = Array.from(confPinInputs).map(i => i.value).join('');
    
    if(val1.length !== 6 || val2.length !== 6) {
        newPinError.textContent = "Ingresa 6 dígitos en ambos campos";
        newPinError.classList.add('show');
        return;
    }
    
    if(val1 !== val2) {
        newPinError.textContent = "Los códigos no coinciden";
        newPinError.classList.add('show');
        return;
    }
    
    const tmpName = localStorage.getItem('TMP_NAME') || 'Usuario';
    const tmpSurname = localStorage.getItem('TMP_SURNAME') || 'Nuevo';
    const tmpEmail = localStorage.getItem('TMP_EMAIL') || 'guest@datastar.com.ar';
    const isAdmin = tmpEmail === 'mmautalen@datastar.com.ar';

    const userDoc = {
        name: tmpName,
        surname: tmpSurname,
        email: tmpEmail,
        pin: val1,
        role: isAdmin ? 'admin' : 'viewer',
        status: isAdmin ? 'approved' : 'pending'
    };

    if (firebaseConfig.apiKey === "TU_FIREBASE_API_KEY") {
        alert("Modo Demo de Base de Datos: Falta configurar las llaves de Firebase en script.js.");
        SECRET_PIN = val1;
        localStorage.setItem('DATASTAR_PIN', val1);
        window.CURRENT_USER = userDoc;
        window.history.replaceState({}, document.title, window.location.pathname);
        authWrapper.style.opacity = '0';
        setTimeout(() => { authWrapper.style.display = 'none'; appContainer.style.display = 'flex'; window.init(); }, 400);
        return;
    }

    const btn = document.getElementById('btnSaveNewPin');
    if(btn) {
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Conectando al Servidor Mundial...';
        btn.disabled = true;
    }

    try {
        // Enforce a strict 6 second timeout to prevent infinite Firebase hanging
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout Firebase")), 6000));
        await Promise.race([
            setDoc(doc(db, "datastar_users", userDoc.email), userDoc),
            timeoutPromise
        ]);
        
        localStorage.removeItem('TMP_NAME');
        localStorage.removeItem('TMP_SURNAME');
        localStorage.removeItem('TMP_EMAIL');
        
        newPinError.classList.remove('show');
        window.history.replaceState({}, document.title, window.location.pathname);
        
        if (userDoc.status === 'approved') {
            window.CURRENT_USER = userDoc;
            authWrapper.style.opacity = '0';
            setTimeout(() => {
                authWrapper.style.display = 'none';
                appContainer.style.display = 'flex';
                window.init();
            }, 400);
        } else {
            showAuthView('viewPending');
            if(btn) {
                btn.innerHTML = 'Guardar y Entrar';
                btn.disabled = false;
            }
        }
    } catch(error) {
        console.error("Error creating user:", error);
        alert("La base de datos mundial rechazó la conexión (Firebase Offline O Permisos Denegados). Vuelve a intentar en unos segundos.");
        if(btn) {
            btn.innerHTML = 'Guardar y Entrar';
            btn.disabled = false;
        }
    }
}

// ------------------------------
// PANEL DE ADMINISTRADOR INTERNACIONAL
// ------------------------------
window.openAdminModal = async function() {
    document.getElementById('profileDropdown').classList.remove('active');
    document.getElementById('adminModal').classList.add('active');
    
    const list = document.getElementById('adminUserList');
    list.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Contactando red mundial...</div>';
    
    if (firebaseConfig.apiKey === "TU_FIREBASE_API_KEY") {
        list.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--warning);">Modo Standalone: No conectaste Google Firebase aún en script.js, por lo tanto no se pueden listar ni recibir usuarios externos hoy.</div>';
        return;
    }

    try {
        const querySnapshot = await getDocs(collection(db, "datastar_users"));
        let html = '';
        querySnapshot.forEach((docSnap) => {
            const u = docSnap.data();
            if(u.email === window.CURRENT_USER.email) return; // Omitir auto-administracion
            
            html += `<div style="background: var(--bg-light); padding: 15px; border-radius: 8px; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; border: 1px solid var(--border-color);">
                <div>
                    <h4 style="margin:0; color: var(--text-dark);">${u.name} ${u.surname}</h4>
                    <p style="margin:0; font-size: 0.85rem; color: var(--text-muted);">${u.email}</p>
                    <span style="font-size: 0.75rem; padding: 2px 8px; border-radius: 12px; background: ${u.status==='approved'?'var(--success)':'var(--warning)'}; color: black; font-weight: bold; margin-top:5px; display:inline-block;">
                        ${u.status.toUpperCase()} - ${u.role.toUpperCase()}
                    </span>
                </div>
                <div style="display: flex; gap: 8px; flex-direction: column;">
                    ${u.status === 'pending' ? `
                        <button class="btn btn-primary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="adminUpdateUser('${u.email}', 'approved', 'admin')">Como Admin</button>
                        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; background: var(--success); color: black; border-color:var(--success);" onclick="adminUpdateUser('${u.email}', 'approved', 'viewer')">Como Visualizador</button>
                        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; background: var(--danger); color: white; border-color:var(--danger);" onclick="adminUpdateUser('${u.email}', 'rejected', 'viewer')">Rechazar</button>
                    ` : `
                        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; background: var(--danger); color: white; border-color:var(--danger);" onclick="adminUpdateUser('${u.email}', 'rejected', 'viewer')">Revocar Acceso</button>
                    `}
                </div>
            </div>`;
        });
        list.innerHTML = html || '<div style="text-align:center; color: var(--text-muted);">No hay solicitudes pendientes en la red.</div>';
    } catch(error) {
        list.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--danger);">Fallo en la conexión cloud. Verifique credenciales.</div>';
    }
}

window.closeAdminModal = function() {
    document.getElementById('adminModal').classList.remove('active');
}

window.adminUpdateUser = async function(email, status, role) {
    if(!confirm("¿Otorgar / Revocar derechos sobre la red?")) return;
    try {
        await updateDoc(doc(db, "datastar_users", email), { status, role });
        window.openAdminModal(); // Refresh live view
    } catch(e) {
        alert("Error alterando los permisos en la base de datos.");
    }
}

// Setup Event Bindings
attachPinListeners(mainPinInputs, window.checkLoginPin, () => pinError.classList.remove('show'));
attachPinListeners(newPinInputs, null, () => newPinError.classList.remove('show'));
attachPinListeners(confPinInputs, null, () => newPinError.classList.remove('show'));
