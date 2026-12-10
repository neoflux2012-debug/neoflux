
(() => {
  "use strict";

  // ==========================================
  // NEO FLUX - CADASTRO
  // ==========================================

  const steps = [...document.querySelectorAll(".step")];
  const progress = document.getElementById("progress");
  const progressLabels = [...document.querySelectorAll("[data-label]")];

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const termsCheckbox = document.getElementById("terms");

  const nextButton1 = document.getElementById("next1");
  const nextButton2 = document.getElementById("next2");

  const error1 = document.getElementById("error1");
  const error2 = document.getElementById("error2");

  // Dados temporários do cadastro.
  // Ainda não são enviados ao Firebase.
  const cadastro = {
    email: "",
    senha: "",
    nicho: "",
    termosAceitos: false
  };

  let etapaAtual = 1;

  // ==========================================
  // NAVEGAÇÃO ENTRE ETAPAS
  // ==========================================

  function mostrarEtapa(numero) {
    etapaAtual = numero;

    steps.forEach((step) => {
      const etapa = Number(step.dataset.step);

      step.classList.toggle("active", etapa === numero);
    });

    progressLabels.forEach((label) => {
      const etapa = Number(label.dataset.label);

      label.classList.toggle("on", etapa <= numero);
    });

    if (progress) {
      progress.style.width = `${(numero / 3) * 100}%`;
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // ==========================================
  // ETAPA 1 - VALIDAR ACESSO
  // ==========================================

  function validarAcesso() {
    error1.textContent = "";

    const email = emailInput.value.trim();
    const senha = passwordInput.value;

    if (!email) {
      error1.textContent = "Informe seu e-mail.";
      emailInput.focus();
      return false;
    }

    if (!emailInput.checkValidity()) {
      error1.textContent = "Digite um endereço de e-mail válido.";
      emailInput.focus();
      return false;
    }

    if (!senha) {
      error1.textContent = "Informe uma senha.";
      passwordInput.focus();
      return false;
    }

    if (senha.length < 6) {
      error1.textContent = "A senha precisa ter pelo menos 6 caracteres.";
      passwordInput.focus();
      return false;
    }

    if (!termsCheckbox.checked) {
      error1.textContent = "Você precisa aceitar os termos de uso para continuar.";
      termsCheckbox.focus();
      return false;
    }

    cadastro.email = email;
    cadastro.senha = senha;
    cadastro.termosAceitos = true;

    return true;
  }

  nextButton1.addEventListener("click", () => {
    if (!validarAcesso()) return;

    mostrarEtapa(2);
  });

  // ==========================================
  // ETAPA 2 - SELECIONAR NICHO
  // ==========================================

  function obterNichoSelecionado() {
    return document.querySelector(
      'input[name="niche"]:checked'
    );
  }

  nextButton2.addEventListener("click", () => {
    error2.textContent = "";

    const nichoSelecionado = obterNichoSelecionado();

    if (!nichoSelecionado) {
      error2.textContent = "Selecione o nicho do seu negócio para continuar.";
      return;
    }

    cadastro.nicho = nichoSelecionado.value;

    document.getElementById("summaryEmail").textContent =
      cadastro.email;

    document.getElementById("summaryNiche").textContent =
      cadastro.nicho;

    mostrarEtapa(3);
  });

  // ==========================================
  // BOTÕES VOLTAR
  // ==========================================

  document.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", () => {
      const destino = Number(button.dataset.back);

      if (destino >= 1 && destino <= 3) {
        mostrarEtapa(destino);
      }
    });
  });

  // ==========================================
  // SUPORTE
  // ==========================================

  const supportButton = document.getElementById("support");

  supportButton.addEventListener("click", () => {
    alert(
      "Nosso canal de suporte será disponibilizado em breve. " +
      "Por enquanto, selecione o nicho mais próximo da atividade do seu negócio."
    );
  });

  // ==========================================
  // ANO DO RODAPÉ
  // ==========================================

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // ==========================================
  // DISPONIBILIZAR DADOS DO CADASTRO
  // ==========================================

  // Não expõe a senha.
  // A integração com Firebase e o pagamento Pix
  // serão implementados na próxima etapa.

  window.NeoFluxCadastro = {
    obterDados: () => ({
      email: cadastro.email,
      nicho: cadastro.nicho,
      termosAceitos: cadastro.termosAceitos
    }),

    obterEtapaAtual: () => etapaAtual
  };

  // ==========================================
  // INICIALIZAÇÃO
  // ==========================================

  mostrarEtapa(1);

})();
