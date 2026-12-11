
/* =========================================
   NEO FLUX - ADMIN MASTER
   Autenticação e navegação administrativa
   ========================================= */

import {
  initializeApp,
  getApps
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


/* =========================================
   FIREBASE
   ========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyChDfJ6psH6wDD6BNONLzaVJfgufp9Ykg",
  authDomain: "neoflux-4c150.firebaseapp.com",
  projectId: "neoflux-4c150",
  storageBucket: "neoflux-4c150.firebasestorage.app",
  messagingSenderId: "726611349916",
  appId: "1:726611349916:web:6a0c7a2b80b25fb60bb859",
  measurementId: "G-VPSVX5FLS8"
};

const app = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

const auth = getAuth(app);

const ADMIN_EMAIL = "neoflux2012@gmail.com";


/* =========================================
   ELEMENTOS
   ========================================= */

const loginScreen = document.getElementById("adminLogin");
const adminPanel = document.getElementById("adminPanel");

const loginForm = document.getElementById("adminLoginForm");
const emailInput = document.getElementById("adminEmail");
const passwordInput = document.getElementById("adminPassword");

const loginButton = document.getElementById("adminLoginButton");
const loginError = document.getElementById("adminLoginError");

const togglePasswordButton =
  document.getElementById("toggleAdminPassword");

const logoutButton = document.getElementById("logoutButton");

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("adminSidebar");

const navItems = document.querySelectorAll(".nav-item");
const adminPages = document.querySelectorAll(".admin-page");

const pageTitle = document.getElementById("pageTitle");


/* =========================================
   ESTADO
   ========================================= */

let autenticando = false;


/* =========================================
   MENSAGENS
   ========================================= */

function mostrarErro(mensagem) {
  loginError.textContent = mensagem;
  loginError.hidden = false;
}

function limparErro() {
  loginError.textContent = "";
  loginError.hidden = true;
}

function atualizarBotaoLogin(carregando) {
  loginButton.disabled = carregando;

  loginButton.innerHTML = carregando
    ? "<span>Verificando acesso...</span>"
    : '<i data-lucide="log-in"></i><span>Entrar no painel</span>';

  atualizarIcones();
}

function atualizarIcones() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}


/* =========================================
   MOSTRAR E OCULTAR TELAS
   ========================================= */

function mostrarLogin() {
  loginScreen.hidden = false;
  adminPanel.hidden = true;

  passwordInput.value = "";
  limparErro();
}

function mostrarPainel() {
  loginScreen.hidden = true;
  adminPanel.hidden = false;

  abrirPagina("overview");
  atualizarIcones();
}


/* =========================================
   VERIFICAÇÃO DE ADMINISTRADOR
   ========================================= */

async function verificarAdministrador(usuario) {
  if (!usuario) {
    return false;
  }

  // Verificação adicional do e-mail autorizado.
  if (usuario.email?.toLowerCase() !== ADMIN_EMAIL) {
    return false;
  }

  // A autorização real vem de uma custom claim
  // definida pelo Firebase Admin SDK no servidor.
  const tokenResult = await usuario.getIdTokenResult(true);

  return tokenResult.claims.admin === true;
}


/* =========================================
   LOGIN
   ========================================= */

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (autenticando) return;

  limparErro();

  const email = emailInput.value.trim().toLowerCase();
  const senha = passwordInput.value;

  if (!email || !senha) {
    mostrarErro("Preencha o e-mail e a senha.");
    return;
  }

  autenticando = true;
  atualizarBotaoLogin(true);

  try {
    const resultado = await signInWithEmailAndPassword(
      auth,
      email,
      senha
    );

    const autorizado = await verificarAdministrador(
      resultado.user
    );

    if (!autorizado) {
      await signOut(auth);

      mostrarErro(
        "Acesso não autorizado. Esta conta não possui permissão de administrador."
      );

      return;
    }

    mostrarPainel();

  } catch (erro) {
    console.error("Erro no login administrativo:", erro);

    const mensagens = {
      "auth/invalid-credential":
        "E-mail ou senha incorretos.",

      "auth/user-not-found":
        "Conta administrativa não encontrada.",

      "auth/wrong-password":
        "Senha incorreta.",

      "auth/invalid-email":
        "Informe um e-mail válido.",

      "auth/too-many-requests":
        "Muitas tentativas. Aguarde um pouco e tente novamente.",

      "auth/network-request-failed":
        "Falha de conexão. Verifique sua internet."
    };

    mostrarErro(
      mensagens[erro.code] ||
      "Não foi possível realizar o acesso. Tente novamente."
    );

  } finally {
    autenticando = false;
    atualizarBotaoLogin(false);
  }
});


/* =========================================
   MOSTRAR / OCULTAR SENHA
   ========================================= */

togglePasswordButton.addEventListener("click", () => {
  const senhaVisivel = passwordInput.type === "text";

  passwordInput.type = senhaVisivel
    ? "password"
    : "text";

  togglePasswordButton.innerHTML = senhaVisivel
    ? '<i data-lucide="eye"></i>'
    : '<i data-lucide="eye-off"></i>';

  togglePasswordButton.setAttribute(
    "aria-label",
    senhaVisivel ? "Mostrar senha" : "Ocultar senha"
  );

  atualizarIcones();
});


/* =========================================
   VERIFICAR SESSÃO AO ABRIR A PÁGINA
   ========================================= */

onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) {
    mostrarLogin();
    return;
  }

  try {
    const autorizado = await verificarAdministrador(usuario);

    if (autorizado) {
      mostrarPainel();
    } else {
      await signOut(auth);
      mostrarLogin();

      mostrarErro(
        "Esta conta não possui autorização para acessar o Admin Master."
      );
    }

  } catch (erro) {
    console.error("Erro ao verificar administrador:", erro);

    await signOut(auth);
    mostrarLogin();

    mostrarErro(
      "Não foi possível verificar sua autorização. Entre novamente."
    );
  }
});


/* =========================================
   SAIR DO PAINEL
   ========================================= */

logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
    mostrarLogin();
  } catch (erro) {
    console.error("Erro ao sair:", erro);
    alert("Não foi possível encerrar a sessão.");
  }
});


/* =========================================
   NAVEGAÇÃO ENTRE ABAS
   ========================================= */

const titulosPaginas = {
  overview: "Visão geral",
  accounts: "Contas",
  support: "Suporte",
  bans: "Banimentos",
  marketplace: "Marketplace",
  plans: "Planos",
  promotions: "Promoções"
};

function abrirPagina(nomePagina) {
  const pagina = document.getElementById(
    `page-${nomePagina}`
  );

  if (!pagina) return;

  adminPages.forEach((item) => {
    item.classList.remove("active");
  });

  navItems.forEach((item) => {
    item.classList.remove("active");
  });

  pagina.classList.add("active");

  const botao = document.querySelector(
    `.nav-item[data-page="${nomePagina}"]`
  );

  if (botao) {
    botao.classList.add("active");
  }

  if (pageTitle) {
    pageTitle.textContent =
      titulosPaginas[nomePagina] || "Admin Master";
  }

  sidebar?.classList.remove("open");
}

navItems.forEach((botao) => {
  botao.addEventListener("click", () => {
    const nomePagina = botao.dataset.page;
    abrirPagina(nomePagina);
  });
});


/* =========================================
   MENU MOBILE
   ========================================= */

menuToggle?.addEventListener("click", () => {
  sidebar?.classList.toggle("open");
});


/* =========================================
   MODAIS
   ========================================= */

function abrirModal(id) {
  const modal = document.getElementById(id);

  if (modal) {
    modal.hidden = false;
    atualizarIcones();
  }
}

function fecharModal(id) {
  const modal = document.getElementById(id);

  if (modal) {
    modal.hidden = true;
  }
}

document.querySelectorAll("[data-close-modal]").forEach((botao) => {
  botao.addEventListener("click", () => {
    fecharModal(botao.dataset.closeModal);
  });
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.hidden = true;
    }
  });
});


/* =========================================
   ABRIR MODAIS DE CADASTRO
   ========================================= */

document.getElementById("createPlanButton")
  ?.addEventListener("click", () => {
    abrirModal("planModal");
  });

document.getElementById("createPromotionButton")
  ?.addEventListener("click", () => {
    abrirModal("promotionModal");
  });


/* =========================================
   FORMULÁRIOS ADMINISTRATIVOS
   ========================================= */

// Os formulários ficam preparados visualmente.
// O salvamento será conectado ao backend seguro
// quando definirmos as coleções e funções do sistema.

document.getElementById("suspendForm")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();

    alert(
      "A suspensão ainda precisa ser conectada ao serviço administrativo seguro."
    );
  });

document.getElementById("planForm")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();

    alert(
      "O cadastro de planos será conectado ao Firestore na próxima etapa."
    );
  });

document.getElementById("promotionForm")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();

    alert(
      "O cadastro de promoções será conectado ao Firestore na próxima etapa."
    );
  });

document.getElementById("chatForm")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();

    alert(
      "O envio de mensagens será conectado ao sistema de suporte."
    );
  });


/* =========================================
   INICIALIZAÇÃO
   ========================================= */

async function iniciarAdmin() {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch (erro) {
    console.error("Erro ao configurar sessão:", erro);
  }

  atualizarIcones();
}

iniciarAdmin();
