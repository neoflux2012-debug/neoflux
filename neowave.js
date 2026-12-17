
/* ==========================================
   NEO WAVE
   SUPORTE INTELIGENTE NEO FLUX
   ========================================== */

/* ==========================================
   CONEXÃO COM FIREBASE
========================================== */

import {
  auth,
  db,
  firebaseReady
} from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
  processIntelligence,
  getPlanCapabilities
} from "./neowave-intelligence.js";
(() => {
  "use strict";

  // ELEMENTOS DA TELA

  const elements = {
    form: document.getElementById("message-form"),
    input: document.getElementById("message-input"),
    sendButton: document.getElementById("send-button"),

    welcome: document.getElementById("welcome-screen"),
    messagesContainer: document.getElementById("messages-container"),
    messagesList: document.getElementById("messages-list"),

    newConversation: document.getElementById("new-conversation"),

    openSettings: document.getElementById("open-settings"),
    closeSettings: document.getElementById("close-settings"),
    settingsPanel: document.getElementById("settings-panel"),

    personality: document.getElementById("wave-personality")
  };

  // ESTADO DO NEO WAVE

 
const state = {
  conversation: [],
  personality: "alegre",
  isProcessing: false,

  user: null,
  userData: null,
  companyId: null,
  companyData: null,
  authenticated: false,

  plan: "start",
  capabilities: null,

  segment: null,
  subsite: null,

  lastIntent: null,
  pendingQuestion: null
};
  // PERSONALIDADES

  const personalities = {
    alegre: {
      greeting: "Olá! 😊 Que bom ter você por aqui!",
      tone: "alegre"
    },

    profissional: {
      greeting: "Olá! Seja bem-vindo ao suporte Neo Flux.",
      tone: "profissional"
    },

    direto: {
      greeting: "Olá! Como posso ajudar?",
      tone: "direto"
    },

    acolhedor: {
      greeting: "Olá! ❤️ Estou aqui para ajudar você.",
      tone: "acolhedor"
    }
  };

  // NORMALIZAÇÃO DE TEXTO

  function normalizeText(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  // CRIAÇÃO DE MENSAGENS

  function addMessage(type, content) {
    const message = document.createElement("div");

    message.className = `message ${type}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";

    const avatarIcon = document.createElement("i");
    avatarIcon.setAttribute(
      "data-lucide",
      type === "user" ? "user-round" : "waves"
    );

    avatar.appendChild(avatarIcon);

    const messageContent = document.createElement("div");
    messageContent.className = "message-content";

    const name = document.createElement("span");
    name.className = "message-name";
    name.textContent = type === "user" ? "Você" : "Neo Wave";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // textContent evita interpretar mensagens como HTML.
    bubble.textContent = content;

    messageContent.appendChild(name);
    messageContent.appendChild(bubble);

    message.appendChild(avatar);
    message.appendChild(messageContent);

    elements.messagesList.appendChild(message);

    if (window.lucide) {
      window.lucide.createIcons({
        root: message
      });
    }

    elements.messagesContainer.scrollTop =
      elements.messagesContainer.scrollHeight;

    return message;
  }

  // MOSTRAR ÁREA DE CONVERSA

  function showConversation() {
    elements.welcome.hidden = true;
    elements.messagesContainer.hidden = false;
  }

  // INDICADOR DE RESPOSTA

  function showTyping() {
    const typing = document.createElement("div");

    typing.className = "message assistant";
    typing.id = "wave-typing";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", "waves");

    avatar.appendChild(icon);

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("span");
    name.className = "message-name";
    name.textContent = "Neo Wave";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = "Estou analisando sua mensagem...";

    content.appendChild(name);
    content.appendChild(bubble);

    typing.appendChild(avatar);
    typing.appendChild(content);

    elements.messagesList.appendChild(typing);

    if (window.lucide) {
      window.lucide.createIcons({
        root: typing
      });
    }

    elements.messagesContainer.scrollTop =
      elements.messagesContainer.scrollHeight;
  }

  function removeTyping() {
    const typing = document.getElementById("wave-typing");

    if (typing) {
      typing.remove();
    }
  }

  // IDENTIFICAR ASSUNTO DA MENSAGEM

  function identifyIntent(message) {
    const text = normalizeText(message);

    if (
      /^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/.test(text)
    ) {
      return "greeting";
    }

    if (
      text.includes("venda") ||
      text.includes("faturamento") ||
      text.includes("financeiro") ||
      text.includes("lucro")
    ) {
      return "sales";
    }

    if (
      text.includes("estoque") ||
      text.includes("produto") ||
      text.includes("mercadoria")
    ) {
      return "stock";
    }

    if (
      text.includes("cadastro") ||
      text.includes("cadastrar")
    ) {
      return "registration";
    }

    if (
      text.includes("erro") ||
      text.includes("problema") ||
      text.includes("nao funciona") ||
      text.includes("dificuldade") ||
      text.includes("travou")
    ) {
      return "problem";
    }

    if (
      text.includes("ajuda") ||
      text.includes("como usar") ||
      text.includes("duvida")
    ) {
      return "help";
    }

    if (
      text.includes("obrigado") ||
      text.includes("obrigada") ||
      text.includes("valeu")
    ) {
      return "thanks";
    }

    return "unknown";
  }

  // RESPOSTAS INICIAIS

  function generateResponse(message) {
    const intent = identifyIntent(message);
    const personality = state.personality;

    const responses = {

      greeting: {
        alegre:
          "Oie! 😊 Como posso ajudar você hoje no Neo Flux?",

        profissional:
          "Olá! Como posso auxiliar você com o Neo Flux?",

        direto:
          "Olá! O que você precisa?",

        acolhedor:
          "Olá! ❤️ Pode me contar o que você precisa. Vamos resolver juntos."
      },

      sales: {
        alegre:
          "Vamos cuidar das vendas! 📊 Você quer ajuda para consultar seu faturamento, analisar resultados ou entender seus números?",

        profissional:
          "Posso orientar você sobre faturamento, vendas e indicadores financeiros. Qual informação deseja consultar?",

        direto:
          "Você quer consultar faturamento, vendas ou resultados?",

        acolhedor:
          "Vamos analisar isso com calma! ❤️ Me conte o que você deseja descobrir sobre suas vendas."
      },

      stock: {
        alegre:
          "Vamos cuidar do estoque! 📦 Você precisa de ajuda com cadastro, entrada, saída ou controle de produtos?",

        profissional:
          "Posso orientar sobre cadastro e movimentação de estoque. Qual operação deseja realizar?",

        direto:
          "É sobre cadastro, entrada, saída ou controle de estoque?",

        acolhedor:
          "Claro! Vamos organizar seu estoque. O que está acontecendo?"
      },

      registration: {
        alegre:
          "Vamos cadastrar! 😊 Qual item você deseja adicionar ao sistema?",

        profissional:
          "Posso orientar você no processo de cadastro. Qual informação deseja cadastrar?",

        direto:
          "O que você deseja cadastrar?",

        acolhedor:
          "Vamos fazer isso juntos! Me diga o que você precisa cadastrar."
      },

      problem: {
        alegre:
          "Calma, vamos resolver! 💜 Me conte o que aconteceu e qual tela você estava utilizando.",

        profissional:
          "Vamos investigar a situação. Descreva o erro apresentado e em qual módulo ele ocorreu.",

        direto:
          "Qual erro apareceu? Em qual tela?",

        acolhedor:
          "Não se preocupe, vamos por partes. ❤️ Me explique o que aconteceu."
      },

      help: {
        alegre:
          "Claro que sim! 😊 Me conte qual função do Neo Flux você quer aprender a utilizar.",

        profissional:
          "Estou à disposição para orientar você sobre as funcionalidades do Neo Flux. Qual módulo deseja conhecer?",

        direto:
          "Qual função você precisa de ajuda para utilizar?",

        acolhedor:
          "Pode perguntar! Estou aqui para ajudar você a entender o sistema."
      },

      thanks: {
        alegre:
          "Por nada! 😄 Sempre que precisar, pode chamar!",

        profissional:
          "Disponha! O suporte Neo Flux permanece à disposição.",

        direto:
          "Por nada! Estou à disposição.",

        acolhedor:
          "Imagina! ❤️ Conte comigo sempre que precisar."
      },

      unknown: {
        alegre:
          "Entendi! 😊 Me conte um pouquinho mais para que eu consiga ajudar você.",

        profissional:
          "Poderia fornecer mais detalhes sobre sua solicitação para que eu possa orientar corretamente?",

        direto:
          "Pode explicar melhor o que você precisa?",

        acolhedor:
          "Quero entender direitinho para ajudar você. Pode me explicar um pouco mais?"
      }
    };

    const selected = responses[intent] || responses.unknown;

    return selected[personality] || selected.alegre;
  }

  // PROCESSAR MENSAGEM

  async function processMessage(message) {
     if (!state.authenticated) return;
    if (state.isProcessing) return;

    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    state.isProcessing = true;
    elements.sendButton.disabled = true;

    showConversation();

    addMessage("user", cleanMessage);

    state.conversation.push({
      role: "user",
      content: cleanMessage,
      timestamp: new Date().toISOString()
    });

    elements.input.value = "";
    elements.input.style.height = "auto";

    showTyping();

    // Resposta temporária local.
    // Futuramente será substituída pelo motor inteligente.

    await new Promise(resolve => setTimeout(resolve, 650));

    removeTyping();

  const result = processIntelligence({
  message: cleanMessage,
  plan: state.plan,
  segment: state.companyData?.segmento || "outros",
  history: state.conversation,
  personality: state.personality
});

state.lastIntent = result.intent;

const response = result.response;

    addMessage("assistant", response);

    state.conversation.push({
      role: "assistant",
      content: response,
      timestamp: new Date().toISOString()
    });

    state.isProcessing = false;
    elements.sendButton.disabled = false;

    elements.input.focus();
  }

  // ENVIAR MENSAGEM

  elements.form.addEventListener("submit", event => {
    event.preventDefault();

    processMessage(elements.input.value);
  });

  // SUGESTÕES INICIAIS

  document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
      const message = button.dataset.message;

      processMessage(message);
    });
  });

  // NOVA CONVERSA

  elements.newConversation.addEventListener("click", () => {
    if (state.isProcessing) return;

    state.conversation = [];

    elements.messagesList.innerHTML = "";

    elements.messagesContainer.hidden = true;
    elements.welcome.hidden = false;

    elements.input.value = "";
    elements.input.focus();
  });

  // ABRIR CONFIGURAÇÕES

  elements.openSettings.addEventListener("click", () => {
    elements.settingsPanel.hidden = false;
  });

  // FECHAR CONFIGURAÇÕES

  elements.closeSettings.addEventListener("click", () => {
    elements.settingsPanel.hidden = true;
  });

  // ALTERAR PERSONALIDADE

  elements.personality.addEventListener("change", event => {
    state.personality = event.target.value;
  });

  // AJUSTAR ALTURA DO CAMPO DE TEXTO

  elements.input.addEventListener("input", () => {
    elements.input.style.height = "auto";

    elements.input.style.height =
      Math.min(elements.input.scrollHeight, 150) + "px";
  });

  // ENTER ENVIA / SHIFT + ENTER QUEBRA LINHA

  elements.input.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      event.preventDefault();

      elements.form.requestSubmit();
    }
  });

  // INICIALIZAÇÃO

/* ==========================================
   IDENTIFICAR USUÁRIO E EMPRESA
========================================== */

async function authenticateNeoWave() {

  await firebaseReady;

  return new Promise((resolve, reject) => {

    let firstCheck = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async user => {

        if (!firstCheck) return;
        firstCheck = false;

        if (!user) {

          state.authenticated = false;

          elements.input.disabled = true;
          elements.sendButton.disabled = true;

          elements.input.placeholder =
            "Entre no Neo Flux para utilizar o Neo Wave.";

          unsubscribe();
          resolve(false);
          return;
        }

        try {

          // Buscar perfil do usuário

          const userRef = doc(db, "usuarios", user.uid);
          const userSnapshot = await getDoc(userRef);

          if (!userSnapshot.exists()) {
            throw new Error("Perfil do usuário não encontrado.");
          }

          const userData = userSnapshot.data();

          if (!userData.empresaId) {
            throw new Error("Este usuário não possui uma empresa vinculada.");
          }

          // Buscar empresa vinculada

          const companyRef = doc(
            db,
            "empresas",
            userData.empresaId
          );

          const companySnapshot = await getDoc(companyRef);

          if (!companySnapshot.exists()) {
            throw new Error("Empresa vinculada não encontrada.");
          }

          // Guardar contexto autenticado

          state.user = user;
          state.userData = userData;
          state.companyId = userData.empresaId;
         state.companyData = companySnapshot.data();
           
// IDENTIFICAR AUTOMATICAMENTE O SUBSITE

const segmentosNeoWave = {
  servicos: "Neo Serviços",
  food: "Neo Food",
  outros: "Outros segmentos"
};

state.segment = String(
  state.companyData.segmento || "outros"
).toLowerCase();

state.subsite = segmentosNeoWave[state.segment] || "Outros segmentos";

console.info("Subsite identificado:", state.subsite);
// Identificar plano contratado

state.plan = String(
  state.companyData.plano || "start"
).toLowerCase();

state.capabilities = getPlanCapabilities(state.plan);

state.authenticated = true;

console.info("Plano Neo Wave:", state.plan);
          elements.input.disabled = false;
          elements.sendButton.disabled = false;

          elements.input.placeholder =
            "Escreva sua mensagem para o Neo Wave...";

          console.info("Neo Wave autenticado:", {
            uid: user.uid,
            empresaId: state.companyId,
            segmento: state.companyData.segmento
          });

          unsubscribe();
          resolve(true);

        } catch (error) {

          console.error("Erro ao identificar usuário:", error);

          elements.input.disabled = true;
          elements.sendButton.disabled = true;

          unsubscribe();
          reject(error);

        }

      },

      error => {
        unsubscribe();
        reject(error);
      }

    );

  });
}

async function initialize() {

  elements.settingsPanel.hidden = true;

  elements.input.disabled = true;
  elements.sendButton.disabled = true;

  if (window.lucide) {
    window.lucide.createIcons();
  }

  try {

    const authenticated = await authenticateNeoWave();

    if (authenticated) {
      console.log("Neo Wave pronto para atendimento.");
    }

  } catch (error) {

    console.error("Falha ao iniciar o Neo Wave:", error);

  }

}

initialize9();
   })();

