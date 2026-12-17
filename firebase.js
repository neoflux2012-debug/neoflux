
/* =========================================================
   NEO FLUX TECHNOLOGY
   firebase.js
   Inicialização central do Firebase
========================================================= */


/* =========================================================
   1. FIREBASE SDK
========================================================= */

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";


import {
    getAuth,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* =========================================================
   2. CONFIGURAÇÃO DO FIREBASE
========================================================= */

const firebaseConfig = {

    apiKey: "AIzaSyChDFj6pshO6wDD6BNONLzaVJfgufp9Ykg",

    authDomain: "neoflux-4c150.firebaseapp.com",

    projectId: "neoflux-4c150",

    storageBucket: "neoflux-4c150.firebasestorage.app",

    messagingSenderId: "726611349916",

    appId: "1:726611349916:web:6a0c7a2b80b25fb60bb859",

    measurementId: "G-VPSVX5FLS8"

};


/* =========================================================
   3. INICIALIZAÇÃO DO FIREBASE
========================================================= */

// Inicializa o aplicativo

const app = initializeApp(firebaseConfig);


// Inicializa autenticação

const auth = getAuth(app);


// Inicializa banco de dados

const db = getFirestore(app);


/* =========================================================
   4. PERSISTÊNCIA DO LOGIN
========================================================= */

// Mantém o usuário conectado no navegador

const firebaseReady = setPersistence(
    auth,
    browserLocalPersistence
);


/* =========================================================
   5. EXPORTAR CONEXÕES
========================================================= */

// Disponibiliza as mesmas instâncias para todos os módulos

export {
    app,
    auth,
    db,
    firebaseReady
};


/* =========================================================
   6. CONFIRMAÇÃO
========================================================= */

console.info(
    "Neo Flux conectada ao Firebase:",
    app.options.projectId
);
