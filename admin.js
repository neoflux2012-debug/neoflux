
/* =====================================================
   NEO FLUX — ADMIN MASTER
   Login, navegação e gerenciamento de preços
   ===================================================== */

import {
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { auth, db, firebaseReady } from "./firebase.js";


/* =====================================================
   CONFIGURAÇÕES
   ===================================================== */

const ADMIN_UID = "r7xwJ14uVThMEKOpyIc6I1lbF0r1";

const PRECOS_DOC = doc(
  db,
  "config_admin",
  "precos_promocoes"
);

const PLANOS_FIXOS = {
  start: {
    nome: "START",
    precoPadrao: 49.99
  },
  pro: {
    nome: "PRO",
    precoPadrao: 79.99
  },
  elite: {
    nome: "ELITE",
    precoPadrao: 99.99
  }
};

let autenticando = false;
let salvandoPrecos = false;
let precosCarregados = false;

let configuracaoPrecos = {
  planos: {}
};


/* =====================================================
   ELEMENTOS
   ===================================================== */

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

const plansContainer =
  document.getElementById("plansContainer");


/* =====================================================
   UTILITÁRIOS
   ===================================================== */

function atualizarIcones() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function mostrarErro(mensagem) {
  if (!loginError) return;

  loginError.textContent = mensagem;
  loginError.hidden = false;
}

function limparErro() {
  if (!loginError) return;

  loginError.textContent = "";
  loginError.hidden = true;
}

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caractere => {
    const entidades = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entidades[caractere];
  });
}

function formatarMoeda(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) return "R$ 0,00";

  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function converterDataParaInput(valor) {
  if (!valor) return "";

  if (typeof valor === "string") {
    return valor.slice(0, 10);
  }

  if (valor.toDate) {
    return valor.toDate().toISOString().slice(0, 10);
  }

  return "";
}

function converterNumero(valor, campo) {
  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0) {
    throw new Error(`Informe um valor válido para ${campo}.`);
  }

  return Number(numero.toFixed(2));
}


/* =====================================================
   LOGIN
   ===================================================== */

function atualizarBotaoLogin(carregando) {
  if (!loginButton) return;

  loginButton.disabled = carregando;

  loginButton.innerHTML = carregando
    ? "<span>Verificando acesso...</span>"
    : '<i data-lucide="log-in"></i><span>Entrar no painel</span>';

  atualizarIcones();
}

function mostrarLogin() {
  if (loginScreen) loginScreen.hidden = false;
  if (adminPanel) adminPanel.hidden = true;

  if (passwordInput) passwordInput.value = "";

  limparErro();
}

function mostrarPainel() {
  if (loginScreen) loginScreen.hidden = true;
  if (adminPanel) adminPanel.hidden = false;

  abrirPagina("overview");
   carregarContas();
  atualizarIcones();
}



/* =====================================================
   VERIFICAÇÃO DE ADMIN MASTER
   Autorização pelo UID exclusivo
   ===================================================== */

async function verificarAdministrador(usuario) {
  if (!usuario) return false;

  try {
    const autorizado = usuario.uid === ADMIN_UID;

    console.log("=== VERIFICAÇÃO ADMIN MASTER ===");
    console.log("UID recebido:", usuario.uid);
    console.log("UID autorizado:", ADMIN_UID);
    console.log("Acesso autorizado:", autorizado);

    return autorizado;

  } catch (erro) {
    console.error("Erro ao verificar Admin Master:", erro);
    return false;
  }
}

/* =====================================================
   ENVIO DO LOGIN
   ===================================================== */

loginForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (autenticando) return;

  limparErro();

  const email = emailInput?.value.trim().toLowerCase();
  const senha = passwordInput?.value;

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

    const autorizado = await verificarAdministrador(resultado.user);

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
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/user-not-found": "Conta administrativa não encontrada.",
      "auth/wrong-password": "Senha incorreta.",
      "auth/invalid-email": "Informe um e-mail válido.",
      "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco.",
      "auth/network-request-failed": "Falha de conexão. Verifique sua internet."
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


/* =====================================================
   MOSTRAR / OCULTAR SENHA
   ===================================================== */

togglePasswordButton?.addEventListener("click", () => {
  if (!passwordInput) return;

  const senhaVisivel = passwordInput.type === "text";

  passwordInput.type = senhaVisivel ? "password" : "text";

  togglePasswordButton.innerHTML = senhaVisivel
    ? '<i data-lucide="eye"></i>'
    : '<i data-lucide="eye-off"></i>';

  togglePasswordButton.setAttribute(
    "aria-label",
    senhaVisivel ? "Mostrar senha" : "Ocultar senha"
  );

  atualizarIcones();
});


/* =====================================================
   VERIFICAR SESSÃO
   ===================================================== */

onAuthStateChanged(auth, async usuario => {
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


/* =====================================================
   SAIR DO PAINEL
   ===================================================== */

logoutButton?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    mostrarLogin();
  } catch (erro) {
    console.error("Erro ao sair:", erro);
    alert("Não foi possível encerrar a sessão.");
  }
});


/* =====================================================
   NAVEGAÇÃO
   ===================================================== */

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
  const pagina = document.getElementById(`page-${nomePagina}`);

  if (!pagina) return;

  adminPages.forEach(item => {
    item.classList.remove("active");
  });

  navItems.forEach(item => {
    item.classList.remove("active");
  });

  pagina.classList.add("active");

  const botao = document.querySelector(
    `.nav-item[data-page="${nomePagina}"]`
  );

  botao?.classList.add("active");

  if (pageTitle) {
    pageTitle.textContent =
      titulosPaginas[nomePagina] || "Admin Master";
  }

  sidebar?.classList.remove("open");

  if (nomePagina === "plans") {
    carregarPrecos();
  }
}

navItems.forEach(botao => {
  botao.addEventListener("click", () => {
    abrirPagina(botao.dataset.page);
  });
});


/* =====================================================
   MENU MOBILE
   ===================================================== */

menuToggle?.addEventListener("click", () => {
  sidebar?.classList.toggle("open");
});


/* =====================================================
   MODAIS
   ===================================================== */

function abrirModal(id) {
  const modal = document.getElementById(id);

  if (modal) {
    modal.hidden = false;
    atualizarIcones();
  }
}

function fecharModal(id) {
  const modal = document.getElementById(id);

  if (modal) modal.hidden = true;
}

document.querySelectorAll("[data-close-modal]").forEach(botao => {
  botao.addEventListener("click", () => {
    fecharModal(botao.dataset.closeModal);
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.hidden = true;
    }
  });
});


/* =====================================================
   PREÇOS — CARREGAR FIRESTORE
   ===================================================== */

async function carregarPrecos() {
  if (!plansContainer) return;

  plansContainer.innerHTML = `
    <p>Carregando preços dos planos...</p>
  `;

  try {
    const snapshot = await getDoc(PRECOS_DOC);

    const dados = snapshot.exists()
      ? snapshot.data()
      : {};

    configuracaoPrecos = {
      ...dados,
      planos: dados.planos || {}
    };

    precosCarregados = true;

    renderizarPlanos();

  } catch (erro) {
    console.error("Erro ao carregar preços:", erro);

    precosCarregados = false;

    plansContainer.innerHTML = `
      <div class="admin-card">
        <h3>Não foi possível carregar os preços.</h3>
        <p>${escaparHTML(erro.message)}</p>
        <button type="button" id="retryPricesButton">
          Tentar novamente
        </button>
      </div>
    `;

    document.getElementById("retryPricesButton")
      ?.addEventListener("click", carregarPrecos);
  }
}


/* =====================================================
   RENDERIZAR OS TRÊS PLANOS FIXOS
   ===================================================== */

function renderizarPlanos() {
  if (!plansContainer) return;

  plansContainer.innerHTML = Object.entries(PLANOS_FIXOS)
    .map(([chave, plano]) => {
      const dados = configuracaoPrecos.planos[chave] || {};

      const normal = dados.normal ?? plano.precoPadrao;
      const promocional = dados.promocional ?? "";

      const ativo = dados.ativo !== false;

      const inicio = converterDataParaInput(dados.inicio);
      const fim = converterDataParaInput(dados.fim);

      const aplicacao = dados.aplicacao || "recorrente";

      const implantacao = dados.implantacao ?? 0;

      return `
        <article class="admin-card plan-price-card"
          data-plan="${chave}">

          <div class="card-header">
            <h3>${plano.nome}</h3>

            <span class="plan-status">
              ${ativo ? "Ativo" : "Inativo"}
            </span>
          </div>

          <div class="form-group">
            <label>Preço mensal normal (R$)</label>
            <input
              type="number"
              class="price-normal"
              min="0"
              step="0.01"
              value="${escaparHTML(normal)}"
              required
            >
          </div>

          <div class="form-group">
            <label>Preço promocional (R$)</label>
            <input
              type="number"
              class="price-promo"
              min="0"
              step="0.01"
              placeholder="Sem promoção"
              value="${escaparHTML(promocional)}"
            >
          </div>

          <div class="form-group">
            <label>Início da promoção</label>
            <input
              type="date"
              class="price-start"
              value="${escaparHTML(inicio)}"
            >
          </div>

          <div class="form-group">
            <label>Fim da promoção</label>
            <input
              type="date"
              class="price-end"
              value="${escaparHTML(fim)}"
            >
          </div>

          <div class="form-group">
            <label>Aplicação da promoção</label>
            <select class="price-application">
              <option value="primeira_mensalidade"
                ${aplicacao === "primeira_mensalidade" ? "selected" : ""}>
                Somente primeira mensalidade
              </option>

              <option value="recorrente"
                ${aplicacao === "recorrente" ? "selected" : ""}>
                Mensalidades recorrentes
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Taxa de implantação (R$)</label>
            <input
              type="number"
              class="price-implantation"
              min="0"
              step="0.01"
              value="${escaparHTML(implantacao)}"
            >
          </div>

          <label class="plan-active-toggle">
            <input
              type="checkbox"
              class="price-active"
              ${ativo ? "checked" : ""}
            >
            Plano ativo
          </label>

          <button
            type="button"
            class="primary-button save-plan-button"
            data-plan="${chave}"
          >
            <i data-lucide="save"></i>
            Salvar ${plano.nome}
          </button>

          <p class="price-feedback" aria-live="polite"></p>

        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".save-plan-button")
    .forEach(botao => {
      botao.addEventListener("click", () => {
        salvarPlano(botao.dataset.plan);
      });
    });

  atualizarIcones();
}


/* =====================================================
   SALVAR UM PLANO
   ===================================================== */

async function salvarPlano(chave) {
  if (salvandoPrecos) return;

  if (!PLANOS_FIXOS[chave]) return;

  const card = document.querySelector(
    `.plan-price-card[data-plan="${chave}"]`
  );

  if (!card) return;

  const feedback = card.querySelector(".price-feedback");
  const botao = card.querySelector(".save-plan-button");

  try {
    if (!auth.currentUser) {
      throw new Error("Faça login novamente para salvar.");
    }

    const autorizado = await verificarAdministrador(auth.currentUser);

    if (!autorizado) {
      throw new Error("Você não possui autorização de administrador.");
    }

    const normal = converterNumero(
      card.querySelector(".price-normal").value,
      "preço normal"
    );

    const campoPromocional = card.querySelector(".price-promo").value;

    const promocional = campoPromocional === ""
      ? null
      : converterNumero(campoPromocional, "preço promocional");

    const implantacao = converterNumero(
      card.querySelector(".price-implantation").value,
      "implantação"
    );

    const inicio = card.querySelector(".price-start").value || null;
    const fim = card.querySelector(".price-end").value || null;

    const aplicacao =
      card.querySelector(".price-application").value;

    const ativo =
      card.querySelector(".price-active").checked;

    if (promocional !== null && promocional >= normal) {
      throw new Error(
        "O preço promocional deve ser menor que o preço normal."
      );
    }

    if (promocional !== null && (!inicio || !fim)) {
      throw new Error(
        "Informe as datas de início e fim da promoção."
      );
    }

    if (inicio && fim && inicio > fim) {
      throw new Error(
        "A data final não pode ser anterior à inicial."
      );
    }

    salvandoPrecos = true;

    botao.disabled = true;
    botao.textContent = "Salvando...";

    if (feedback) {
      feedback.textContent = "Salvando alterações...";
    }

    const planoAtualizado = {
      normal,
      promocional,
      ativo,
      inicio,
      fim,
      aplicacao,
      implantacao
    };

    const planosAtualizados = {
      ...configuracaoPrecos.planos,
      [chave]: planoAtualizado
    };

    await setDoc(
      PRECOS_DOC,
      {
        ...configuracaoPrecos,
        planos: planosAtualizados,
        atualizadoEm: serverTimestamp(),
        atualizadoPor: auth.currentUser.uid
      },
      { merge: true }
    );

    configuracaoPrecos.planos = planosAtualizados;

    if (feedback) {
      feedback.textContent = "Preços salvos com sucesso!";
    }

    renderizarPlanos();

    const cardAtualizado = document.querySelector(
      `.plan-price-card[data-plan="${chave}"]`
    );

    const novoFeedback =
      cardAtualizado?.querySelector(".price-feedback");

    if (novoFeedback) {
      novoFeedback.textContent = "Preços salvos com sucesso!";
    }

  } catch (erro) {
    console.error("Erro ao salvar plano:", erro);

    if (feedback) {
      feedback.textContent = erro.message;
    }

    alert(
      "Não foi possível salvar o plano:\n" + erro.message
    );

  } finally {
    salvandoPrecos = false;

    if (botao) {
      botao.disabled = false;
      botao.innerHTML = `
        <i data-lucide="save"></i>
        Salvar ${PLANOS_FIXOS[chave].nome}
      `;
    }

    atualizarIcones();
  }
}


/* =====================================================
   BOTÕES DE PLANOS
   ===================================================== */

document.getElementById("createPlanButton")
  ?.addEventListener("click", () => {
    alert(
      "Os planos START, PRO e ELITE são fixos. Para alterar os valores, utilize os campos desta tela."
    );

    abrirPagina("plans");
  });


/* =====================================================
   FORMULÁRIO DE SUSPENSÃO
   ===================================================== */

document.getElementById("suspendForm")
  ?.addEventListener("submit", event => {
    event.preventDefault();

    alert(
      "A suspensão ainda precisa ser conectada ao serviço administrativo seguro."
    );
  });


/* =====================================================
   FORMULÁRIO DE PROMOÇÕES
   ===================================================== */

document.getElementById("createPromotionButton")
  ?.addEventListener("click", () => {
    abrirModal("promotionModal");
  });

document.getElementById("promotionForm")
  ?.addEventListener("submit", event => {
    event.preventDefault();

    alert(
      "O cadastro de cupons ainda precisa ser conectado ao Firestore. As promoções dos preços dos planos já podem ser configuradas na área Planos."
    );
  });


/* =====================================================
   SUPORTE
   ===================================================== */

document.getElementById("chatForm")
  ?.addEventListener("submit", event => {
    event.preventDefault();

    alert(
      "O envio de mensagens ainda precisa ser conectado ao sistema de suporte."
    );
  });


/* =====================================================
   INICIALIZAÇÃO
   ===================================================== */

// =========================================
// CONTAS - CARREGAR EMPRESAS DO FIRESTORE
// =========================================

let empresasCarregadas = [];

async function carregarContas() {
  const tabela = document.getElementById("accountsTable");

  if (!tabela) return;

  tabela.innerHTML = `
    <tr>
      <td colspan="5">Carregando empresas...</td>
    </tr>
  `;

  try {
    const resultado = await getDocs(collection(db, "empresas"));

    empresasCarregadas = resultado.docs.map(documento => ({
      id: documento.id,
      ...documento.data()
    }));

    renderizarContas();

    const total = document.getElementById("totalAccounts");

    if (total) {
      total.textContent = empresasCarregadas.length;
    }

  } catch (erro) {
    console.error("Erro ao carregar empresas:", erro);

    tabela.innerHTML = `
      <tr>
        <td colspan="5">
          Não foi possível carregar as empresas.
          Verifique as regras do Firestore.
        </td>
      </tr>
    `;
  }
}


// =========================================
// CONTAS - EXIBIR NA TABELA
// =========================================

function renderizarContas() {
  const tabela = document.getElementById("accountsTable");

  if (!tabela) return;

  const busca = (
    document.getElementById("accountSearch")?.value || ""
  ).toLowerCase();

  const filtro = document.getElementById("accountFilter")?.value || "all";

  const filtradas = empresasCarregadas.filter(empresa => {
    const nome = (empresa.nome || "").toLowerCase();
    const email = (empresa.emailResponsavel || "").toLowerCase();

    const correspondeBusca =
      nome.includes(busca) || email.includes(busca);

    const status = (empresa.status || "").toLowerCase();

    const correspondeFiltro =
      filtro === "all" ||
      (filtro === "active" && status === "ativa") ||
      (filtro === "suspended" && status === "suspensa");

    return correspondeBusca && correspondeFiltro;
  });

  if (!filtradas.length) {
    tabela.innerHTML = `
      <tr>
        <td colspan="5">Nenhuma empresa encontrada.</td>
      </tr>
    `;
    return;
  }

  tabela.innerHTML = filtradas.map(empresa => {
    const plano = (empresa.plano || "start").toUpperCase();

    const status = empresa.status || "ativa";

    return `
      <tr>
        <td>${escaparHTML(empresa.nome || "Sem nome")}</td>

        <td>${escaparHTML(empresa.emailResponsavel || "Não informado")}</td>

        <td>
          <strong>${escaparHTML(plano)}</strong>
        </td>

        <td>${escaparHTML(status)}</td>

        <td>
          <button
            class="account-plan-button"
            data-empresa-id="${escaparHTML(empresa.id)}"
          >
            Planos
          </button>
        </td>
      </tr>
    `;
  }).join("");

  document.querySelectorAll(".account-plan-button").forEach(botao => {
    botao.addEventListener("click", () => {
      abrirSeletorPlano(botao.dataset.empresaId);
    });
  });
}


// =========================================
// PROTEÇÃO CONTRA HTML INJETADO
// =========================================

function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caractere]);
}


// =========================================
// BUSCA E FILTRO
// =========================================

document.getElementById("accountSearch")
  ?.addEventListener("input", renderizarContas);

document.getElementById("accountFilter")
  ?.addEventListener("change", renderizarContas);
async function iniciarAdmin() {
  try {
    if (firebaseReady) {
      await firebaseReady;
    }

    await setPersistence(auth, browserLocalPersistence);

  } catch (erro) {
    console.error("Erro na inicialização do Admin:", erro);
  }

  atualizarIcones();
}

iniciarAdmin();
