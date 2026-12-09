
/* =========================================================
   NEO FLUX TECHNOLOGY
   neo.js
   Firebase + Site comercial + Assinaturas
========================================================= */


/* =========================================================
   1. FIREBASE SDK
========================================================= */

import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    updateProfile,
    setPersistence,
    browserLocalPersistence
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    collection,
    serverTimestamp,
    writeBatch
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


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
   3. INICIALIZAÇÃO
========================================================= */

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);

await setPersistence(auth, browserLocalPersistence);

console.info("Neo Flux conectada ao Firebase:", app.options.projectId);


/* =========================================================
   4. ESTADO PRINCIPAL
========================================================= */

const NeoFlux = {

    app,
    auth,
    db,

    currentUser: null,

    selectedPlan: null,

    selectedSegment: null,

    currentCompany: null,

    segments: {

        servicos: {
            name: "Serviços"
        },

        food: {
            name: "Food"
        },

        salao: {
            name: "Salão de beleza"
        },

        loja: {
            name: "Loja de roupa"
        },

        buffet: {
            name: "Buffet"
        },

        outros: {
            name: "Outros segmentos"
        }

    },

    plans: [
        "start",
        "pro",
        "elite"
    ]

};


/* =========================================================
   5. FUNÇÕES AUXILIARES
========================================================= */

function normalizarTexto(texto) {

    return String(texto || "").trim();

}


function validarEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

}


function traduzirErroFirebase(error) {

    const errors = {

        "auth/email-already-in-use":
            "Este e-mail já possui uma conta cadastrada.",

        "auth/invalid-email":
            "O endereço de e-mail é inválido.",

        "auth/weak-password":
            "A senha precisa ter pelo menos 6 caracteres.",

        "auth/user-not-found":
            "Não encontramos uma conta com este e-mail.",

        "auth/wrong-password":
            "E-mail ou senha incorretos.",

        "auth/invalid-credential":
            "E-mail ou senha incorretos.",

        "auth/too-many-requests":
            "Muitas tentativas. Aguarde um pouco e tente novamente.",

        "auth/network-request-failed":
            "Erro de conexão. Verifique sua internet.",

        "permission-denied":
            "O Firebase não autorizou esta operação. Confira as regras do Firestore."

    };

    return errors[error.code] ||
        error.message ||
        "Ocorreu um erro inesperado.";

}


/* =========================================================
   6. CADASTRO DE USUÁRIO E EMPRESA
========================================================= */

/*
   Dados esperados:

   {
       nome: "Nome do responsável",
       email: "email@empresa.com",
       senha: "senha",
       telefone: "telefone",
       empresa: "Nome da empresa",
       segmento: "servicos",
       plano: "start"
   }

   A senha nunca é armazenada no Firestore.
*/

async function cadastrarUsuario(dados) {

    const nome = normalizarTexto(dados.nome);

    const email = normalizarTexto(dados.email).toLowerCase();

    const senha = String(dados.senha || "");

    const telefone = normalizarTexto(dados.telefone);

    const nomeEmpresa = normalizarTexto(dados.empresa);

    const segmento = dados.segmento;

    const plano = dados.plano;


    if (!nome || !email || !senha || !nomeEmpresa) {

        throw new Error(
            "Preencha nome, e-mail, senha e nome da empresa."
        );

    }


    if (!validarEmail(email)) {

        throw new Error("Informe um e-mail válido.");

    }


    if (senha.length < 6) {

        throw new Error("A senha deve possuir pelo menos 6 caracteres.");

    }


    if (!NeoFlux.segments[segmento]) {

        throw new Error("Selecione um segmento válido.");

    }


    if (!NeoFlux.plans.includes(plano)) {

        throw new Error("Selecione um plano válido.");

    }


    let credential;


    try {

        // Cria a conta de autenticação

        credential = await createUserWithEmailAndPassword(
            auth,
            email,
            senha
        );


        const user = credential.user;

        await updateProfile(user, {
            displayName: nome
        });


        // Gera identificador exclusivo da empresa

        const empresaRef = doc(collection(db, "empresas"));

        const empresaId = empresaRef.id;


        // Referências dos documentos

        const usuarioRef = doc(db, "usuarios", user.uid);

        const membroRef = doc(
            db,
            "empresas",
            empresaId,
            "membros",
            user.uid
        );


        // Grava os dados em lote

        const batch = writeBatch(db);


        batch.set(usuarioRef, {

            uid: user.uid,

            nome,

            email,

            telefone,

            empresaId,

            tipo: "responsavel",

            status: "ativo",

            criadoEm: serverTimestamp(),

            atualizadoEm: serverTimestamp()

        });


        batch.set(empresaRef, {

            empresaId,

            nome: nomeEmpresa,

            segmento,

            segmentoNome: NeoFlux.segments[segmento].name,

            responsavelId: user.uid,

            emailResponsavel: email,

            telefone,

            plano,

            assinaturaStatus: "aguardando_contratacao",

            status: "ativa",

            criadoEm: serverTimestamp(),

            atualizadoEm: serverTimestamp()

        });


        batch.set(membroRef, {

            uid: user.uid,

            nome,

            email,

            cargo: "proprietario",

            permissoes: ["administrador"],

            criadoEm: serverTimestamp()

        });


        await batch.commit();


        NeoFlux.currentUser = user;

        NeoFlux.currentCompany = empresaId;

        NeoFlux.selectedPlan = plano;

        NeoFlux.selectedSegment = segmento;


        console.info("Cadastro criado:", user.uid);


        return {

            sucesso: true,

            uid: user.uid,

            empresaId,

            plano,

            segmento,

            mensagem: "Conta criada com sucesso."

        };


    } catch (error) {

        /*
           Se o usuário foi criado, mas houve falha ao
           gravar a empresa, não apagamos a conta
           automaticamente. Isso permite recuperar o cadastro.
        */

        console.error("Erro no cadastro:", error);

        throw new Error(traduzirErroFirebase(error));

    }

}


/* =========================================================
   7. LOGIN
========================================================= */

async function entrarUsuario(email, senha) {

    email = normalizarTexto(email).toLowerCase();

    senha = String(senha || "");


    if (!validarEmail(email) || !senha) {

        throw new Error("Informe um e-mail e uma senha válidos.");

    }


    try {

        const credential = await signInWithEmailAndPassword(
            auth,
            email,
            senha
        );


        const user = credential.user;

        const usuarioRef = doc(db, "usuarios", user.uid);

        const usuarioSnapshot = await getDoc(usuarioRef);


        if (!usuarioSnapshot.exists()) {

            throw new Error(
                "Conta autenticada, mas o perfil ainda não foi encontrado."
            );

        }


        const dadosUsuario = usuarioSnapshot.data();

        NeoFlux.currentUser = user;

        NeoFlux.currentCompany = dadosUsuario.empresaId || null;


        return {

            sucesso: true,

            uid: user.uid,

            usuario: dadosUsuario,

            mensagem: "Login realizado com sucesso."

        };


    } catch (error) {

        console.error("Erro no login:", error);

        throw new Error(traduzirErroFirebase(error));

    }

}


/* =========================================================
   8. RECUPERAÇÃO DE SENHA
========================================================= */

async function recuperarSenha(email) {

    email = normalizarTexto(email).toLowerCase();


    if (!validarEmail(email)) {

        throw new Error("Informe um e-mail válido.");

    }


    try {

        await sendPasswordResetEmail(auth, email);

        return {

            sucesso: true,

            mensagem: "E-mail de recuperação enviado."

        };

    } catch (error) {

        console.error("Erro ao recuperar senha:", error);

        throw new Error(traduzirErroFirebase(error));

    }

}


/* =========================================================
   9. SAIR DA CONTA
========================================================= */

async function sairUsuario() {

    try {

        await signOut(auth);

        NeoFlux.currentUser = null;

        NeoFlux.currentCompany = null;

        NeoFlux.selectedPlan = null;

        NeoFlux.selectedSegment = null;

        return {
            sucesso: true
        };

    } catch (error) {

        console.error("Erro ao sair:", error);

        throw new Error(traduzirErroFirebase(error));

    }

}


/* =========================================================
   10. OBSERVAR AUTENTICAÇÃO
========================================================= */

onAuthStateChanged(auth, async user => {

    NeoFlux.currentUser = user;

    if (!user) {

        NeoFlux.currentCompany = null;

        console.info("Nenhum usuário autenticado.");

        return;

    }


    try {

        const usuarioRef = doc(db, "usuarios", user.uid);

        const snapshot = await getDoc(usuarioRef);


        if (snapshot.exists()) {

            const dados = snapshot.data();

            NeoFlux.currentCompany = dados.empresaId || null;

            console.info("Usuário autenticado:", user.email);

        } else {

            console.warn(
                "Usuário autenticado sem perfil cadastrado no Firestore."
            );

        }

    } catch (error) {

        console.error("Erro ao carregar perfil:", error);

    }

});


/* =========================================================
   11. MENU MOBILE
========================================================= */

function inicializarMenuMobile() {

    const menuButton = document.getElementById("mobileMenu");

    const navigation = document.getElementById("mainNav");

    if (!menuButton || !navigation) return;


    function fecharMenu() {

        navigation.classList.remove("active");

        menuButton.setAttribute("aria-expanded", "false");

        menuButton.setAttribute("aria-label", "Abrir menu");

        const icon = menuButton.querySelector("i");

        if (icon) {

            icon.setAttribute("data-lucide", "menu");

            inicializarIcones();

        }

    }


    menuButton.addEventListener("click", () => {

        const isOpen = navigation.classList.toggle("active");

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu" : "Abrir menu"
        );

        const icon = menuButton.querySelector("i");

        if (icon) {

            icon.setAttribute(
                "data-lucide",
                isOpen ? "x" : "menu"
            );

            inicializarIcones();

        }

    });


    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", fecharMenu);

    });


    document.addEventListener("click", event => {

        const clicouDentro =
            navigation.contains(event.target) ||
            menuButton.contains(event.target);

        if (!clicouDentro) fecharMenu();

    });

}


/* =========================================================
   12. COMPARAÇÃO DE ASSINATURAS
========================================================= */

function inicializarComparacao() {

    const button = document.getElementById("compareSubscriptions");

    const panel = document.getElementById("comparisonPanel");

    const arrow = document.getElementById("compareArrow");


    if (!button || !panel) return;


    button.addEventListener("click", () => {

        const isOpening = panel.hidden;

        panel.hidden = !isOpening;

        button.setAttribute(
            "aria-expanded",
            String(isOpening)
        );


        if (arrow) {

            arrow.style.transition = "transform 0.3s ease";

            arrow.style.transform =
                isOpening ? "rotate(180deg)" : "rotate(0deg)";

        }


        if (!isOpening) {

            limparSelecaoSegmento();

        } else {

            setTimeout(() => {

                panel.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });

            }, 100);

        }

    });

}


/* =========================================================
   13. SELEÇÃO DE SEGMENTOS
========================================================= */

function inicializarSegmentos() {

    document.querySelectorAll(".business-option").forEach(option => {

        option.addEventListener("click", () => {

            selecionarSegmento(option.dataset.segment);

        });

    });

}


function selecionarSegmento(segmentId) {

    const segment = NeoFlux.segments[segmentId];

    if (!segment) return;


    NeoFlux.selectedSegment = segmentId;


    document.querySelectorAll(".business-option").forEach(option => {

        const selected = option.dataset.segment === segmentId;

        option.classList.toggle("selected", selected);

        option.setAttribute(
            "aria-pressed",
            String(selected)
        );

    });


    const result = document.getElementById("comparisonResult");

    const title = document.getElementById("selectedSegmentTitle");

    const description = document.getElementById(
        "selectedSegmentDescription"
    );


    if (result && title && description) {

        title.textContent = segment.name;

        description.textContent =
            "Segmento selecionado. A comparação dos planos será configurada nesta etapa.";

        result.hidden = false;

    }


    console.info("Segmento selecionado:", segmentId);

    inicializarIcones();

}


/* =========================================================
   14. LIMPAR SELEÇÃO
========================================================= */

function limparSelecaoSegmento() {

    NeoFlux.selectedSegment = null;


    document.querySelectorAll(".business-option").forEach(option => {

        option.classList.remove("selected");

        option.setAttribute("aria-pressed", "false");

    });


    const result = document.getElementById("comparisonResult");

    if (result) result.hidden = true;

}


/* =========================================================
   15. SELEÇÃO DOS PLANOS
========================================================= */

function inicializarPlanos() {

    document.querySelectorAll(".subscription-button").forEach(button => {

        button.addEventListener("click", () => {

            const plan = button.dataset.plan;

            selecionarPlano(plan);

        });

    });

}


function selecionarPlano(plan) {

    if (!NeoFlux.plans.includes(plan)) return;


    NeoFlux.selectedPlan = plan;


    console.info("Plano escolhido:", plan);


    /*
       A próxima etapa conectará esta escolha
       ao formulário de cadastro e contratação.
    */

}


/* =========================================================
   16. CONSULTAR ESCOLHAS
========================================================= */

function obterEscolhasNeoFlux() {

    return {

        plano: NeoFlux.selectedPlan,

        segmento: NeoFlux.selectedSegment,

        segmentoNome: NeoFlux.selectedSegment
            ? NeoFlux.segments[NeoFlux.selectedSegment].name
            : null

    };

}


/* =========================================================
   17. INICIALIZAR ÍCONES
========================================================= */

function inicializarIcones() {

    if (window.lucide) {

        window.lucide.createIcons();

    }

}


/* =========================================================
   18. INICIALIZAR SITE
========================================================= */

function inicializarSite() {

    inicializarMenuMobile();

    inicializarComparacao();

    inicializarSegmentos();

    inicializarPlanos();

    inicializarIcones();

    console.info("Neo Flux inicializada.");

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        inicializarSite,
        { once: true }
    );

} else {

    inicializarSite();

}


/* =========================================================
   19. API PÚBLICA NEO FLUX
========================================================= */

window.NeoFlux = {

    selecionarPlano,

    selecionarSegmento,

    obterEscolhas: obterEscolhasNeoFlux,

    cadastrarUsuario,

    entrarUsuario,

    recuperarSenha,

    sairUsuario,

    obterUsuario: () => NeoFlux.currentUser,

    obterEmpresa: () => NeoFlux.currentCompany,

    firebase: {
        app,
        auth,
        db
    }

};


/* =========================================================
   FIM DO NEO.JS
========================================================= */
