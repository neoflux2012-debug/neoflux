
import { db, firebaseReady } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


(async () => {

    "use strict";

    await firebaseReady;


    /* =====================================================
       CONFIGURAÇÕES
    ===================================================== */

    const PRECOS_DOC = doc(
        db,
        "config_admin",
        "precos_promocoes"
    );

    const steps = [...document.querySelectorAll(".step")];

    const labels = [...document.querySelectorAll("[data-label]")];

    const progress = document.getElementById("progress");


    /* =====================================================
       DADOS DO CADASTRO
    ===================================================== */

const data = {
    plan: "",
    planPrice: null,
    planPriceType: "",
    name: "",
    email: "",
    phone: "",
    system: "",
    company: "",
    niche: "",
    terms: false
};

    let configuracaoPrecos = {};

    let pricesLoaded = false;

    let paymentMethod = "pix";


    /* =====================================================
       ELEMENTOS AUXILIARES
    ===================================================== */

    const getValue = id =>
        document.getElementById(id)?.value.trim() || "";


    const showError = (id, message) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = message;
        }

    };


    const clearError = id => showError(id, "");


    const moeda = valor =>
        Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });


    /* =====================================================
       PREÇOS — ADMIN MASTER / FIREBASE
    ===================================================== */

    function promocaoValida(config) {

        if (!config || config.ativo !== true) {
            return false;
        }

        if (
            config.promocional === null ||
            config.promocional === undefined ||
            config.promocional === ""
        ) {
            return false;
        }

        const normal = Number(config.normal);

        const promocional = Number(config.promocional);

        if (
            !Number.isFinite(normal) ||
            !Number.isFinite(promocional) ||
            normal <= 0 ||
            promocional <= 0 ||
            promocional >= normal
        ) {
            return false;
        }

        if (!config.inicio || !config.fim) {
            return false;
        }

        const agora = new Date();

        const hoje = [
            agora.getFullYear(),
            String(agora.getMonth() + 1).padStart(2, "0"),
            String(agora.getDate()).padStart(2, "0")
        ].join("-");

        return hoje >= config.inicio && hoje <= config.fim;

    }


    function obterPrecoAtual(config) {

        if (!config) return null;

        const normal = Number(config.normal);

        if (!Number.isFinite(normal) || normal <= 0) {
            return null;
        }

        if (promocaoValida(config)) {

            return {
                valor: Number(config.promocional),
                normal,
                promocional: true,
                aplicacao: config.aplicacao || "primeira_mensalidade"
            };

        }

        return {
            valor: normal,
            normal,
            promocional: false,
            aplicacao: "recorrente"
        };

    }


    function exibirPreco(id, config) {

        const elemento = document.getElementById(`price-${id}`);

        if (!elemento) return;

        const preco = obterPrecoAtual(config);

        elemento.replaceChildren();

        if (!preco) {

            elemento.textContent = "Preço indisponível";

            return;

        }

        const periodo = preco.promocional
            ? preco.aplicacao === "recorrente"
                ? "por mês"
                : "na primeira mensalidade"
            : "por mês";


        if (preco.promocional) {

            const antigo = document.createElement("del");

            antigo.textContent = moeda(preco.normal);

            elemento.appendChild(antigo);

        }

        const valor = document.createElement("strong");

        valor.textContent = moeda(preco.valor);

        const descricao = document.createElement("small");

        descricao.textContent = periodo;

        elemento.append(valor, descricao);

    }


    function obterConfiguracaoPlano(id) {

        return configuracaoPrecos.planos?.[id] || null;

    }


    async function carregarPrecos() {

        const ids = ["start", "pro", "elite"];

        try {

            const snapshot = await getDoc(PRECOS_DOC);

            if (!snapshot.exists()) {

                throw new Error(
                    "As configurações de preços ainda não foram cadastradas no Admin Master."
                );

            }

            configuracaoPrecos = snapshot.data();

            ids.forEach(id => {

                exibirPreco(
                    id,
                    obterConfiguracaoPlano(id)
                );

            });

            pricesLoaded = ids.every(id => {

                return obterPrecoAtual(
                    obterConfiguracaoPlano(id)
                ) !== null;

            });

            console.info(
                "Preços do Neo Flux carregados do Admin Master."
            );

        } catch (error) {

            console.error(
                "Erro ao carregar preços:",
                error
            );

            configuracaoPrecos = {};

            ids.forEach(id => {

                const elemento = document.getElementById(`price-${id}`);

                if (elemento) {
                    elemento.textContent = "Preço indisponível";
                }

            });

            pricesLoaded = false;

        }

    }


    /* =====================================================
       NAVEGAÇÃO ENTRE ETAPAS
    ===================================================== */

    function initializeIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }


    function showStep(number) {

        steps.forEach(step => {

            step.classList.toggle(
                "active",
                Number(step.dataset.step) === number
            );

        });


        labels.forEach(label => {

            label.classList.toggle(
                "on",
                Number(label.dataset.label) <= number
            );

        });


        if (progress) {

            progress.style.width = `${number * 20}%`;

        }


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        initializeIcons();

    }


    /* =====================================================
       ETAPA 1 — SELEÇÃO DO PLANO
    ===================================================== */

    document.getElementById("next1")?.addEventListener("click", async () => {

        clearError("error1");

        if (!pricesLoaded) {

            await carregarPrecos();

            if (!pricesLoaded) {

                showError(
                    "error1",
                    "Não foi possível carregar os preços. Tente novamente."
                );

                return;

            }

        }


        const selected = document.querySelector(
            'input[name="plan"]:checked'
        );


        if (!selected) {

            showError(
                "error1",
                "Selecione um plano para continuar."
            );

            return;

        }


        const planConfig = obterConfiguracaoPlano(selected.value);

        const preco = obterPrecoAtual(planConfig);


        if (!preco) {

            showError(
                "error1",
                "O preço deste plano não está disponível."
            );

            return;

        }


        data.plan = selected.value;

        data.planPrice = preco.valor;

        data.planPriceType = preco.promocional
            ? preco.aplicacao
            : "recorrente";


        showStep(2);

    });


    /* =====================================================
       ETAPA 2 — CRIAÇÃO DO ACESSO
    ===================================================== */

    document.getElementById("next2")?.addEventListener("click", () => {

        clearError("error2");

        const name = getValue("name");

        const email = getValue("email");

        const phone = getValue("phone");

        const password =
            document.getElementById("password")?.value || "";

        const terms =
            document.getElementById("terms")?.checked || false;

        const emailValid =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);


        if (!name) {

            showError(
                "error2",
                "Informe seu nome completo."
            );

            document.getElementById("name")?.focus();

            return;

        }


        if (!emailValid) {

            showError(
                "error2",
                "Digite um e-mail válido."
            );

            document.getElementById("email")?.focus();

            return;

        }


        if (!phone) {

            showError(
                "error2",
                "Informe seu telefone ou WhatsApp."
            );

            document.getElementById("phone")?.focus();

            return;

        }


        if (password.length < 6) {

            showError(
                "error2",
                "A senha precisa ter pelo menos 6 caracteres."
            );

            document.getElementById("password")?.focus();

            return;

        }


        if (!terms) {

            showError(
                "error2",
                "Você precisa aceitar os termos de uso."
            );

            return;

        }


        data.name = name;

        data.email = email;

        data.phone = phone;

        data.terms = true;


        showStep(3);

    });


    /* =====================================================
       ETAPA 3 — ESCOLHA DO SISTEMA
    ===================================================== */

    const servicesInfo =
        document.getElementById("servicesInfo");

const serviceNicheGroup =
    document.getElementById("serviceNicheGroup");
    
    document.querySelectorAll('input[name="system"]').forEach(input => {

        input.addEventListener("change", () => {

            data.system = input.value;

            if (servicesInfo) {

                servicesInfo.hidden =
                    input.value !== "servicos";

            }
if (serviceNicheGroup) {

    serviceNicheGroup.hidden =
        input.value !== "servicos";

}

if (input.value !== "servicos") {

    document.querySelectorAll(
        'input[name="serviceNiche"]'
    ).forEach(radio => radio.checked = false);

    data.niche = "";

}
            
            clearError("error3");

            initializeIcons();

        });

    });


    document.getElementById("next3")?.addEventListener("click", () => {

        clearError("error3");

        const selected = document.querySelector(
            'input[name="system"]:checked'
        );


        if (!selected) {

            showError(
                "error3",
                "Escolha entre Neo Food e Neo Serviços."
            );

            return;

        }


        data.system = selected.value;

        showStep(4);

    });


    /* =====================================================
       ETAPA 4 — DADOS DA EMPRESA
    ===================================================== */

   document.getElementById("next4")?.addEventListener("click", () => {

    clearError("error4");

    const company = getValue("company");

    if (!company) {

        showError(
            "error4",
            "Informe o nome da sua empresa."
        );

        document.getElementById("company")?.focus();

        return;

    }

    let selectedNiche = null;

    if (data.system === "servicos") {

        selectedNiche = document.querySelector(
            'input[name="serviceNiche"]:checked'
        );

        if (!selectedNiche) {

            showError(
                "error4",
                "Selecione o nicho da sua empresa."
            );

            return;

        }

        data.niche = selectedNiche.value;

    } else {

        data.niche = "";

    }

    data.company = company;

    updateSummary();

    atualizarCheckout();

    atualizarPix();

    showStep(5);

});


    /* =====================================================
       ETAPA 5 — RESUMO DA CONTRATAÇÃO
    ===================================================== */

    function updateSummary() {

        const planNames = {
            start: "START",
            pro: "PRO",
            elite: "ELITE"
        };

        const systemNames = {
            food: "Neo Food",
            servicos: "Neo Serviços"
        };


        document.getElementById("summaryPlan").textContent =
            planNames[data.plan] || "—";


        document.getElementById("summarySystem").textContent =
            systemNames[data.system] || "—";


        document.getElementById("summaryCompany").textContent =
            data.company || "—";


        document.getElementById("summaryEmail").textContent =
            data.email || "—";


        const summaryPrice =
            document.getElementById("summaryPrice");

        if (summaryPrice) {

            summaryPrice.textContent =
                data.planPrice !== null
                    ? moeda(data.planPrice)
                    : "—";

        }

    }


    /* =====================================================
       NEO PAY — VALOR DO CHECKOUT
    ===================================================== */

    function atualizarCheckout() {

        const total = document.getElementById("checkoutTotal");

        const periodo = document.getElementById("checkoutPeriod");


        if (total) {

            total.textContent =
                data.planPrice !== null
                    ? moeda(data.planPrice)
                    : "—";

        }


        if (periodo) {

            if (data.planPriceType === "primeira_mensalidade") {

                periodo.textContent =
                    "Valor promocional na primeira mensalidade";

            } else if (data.planPriceType === "recorrente") {

                periodo.textContent =
                    "Valor da mensalidade";

            } else {

                periodo.textContent =
                    "Conforme plano escolhido";

            }

        }

    }


    /* =====================================================
       NEO PAY — SELEÇÃO DE PAGAMENTO
    ===================================================== */

    const paymentPix =
        document.getElementById("paymentPix");

    const paymentCard =
        document.getElementById("paymentCard");

    const pixPanel =
        document.getElementById("pixPanel");

    const cardPanel =
        document.getElementById("cardPanel");
    // Esconde os painéis de pagamento ao abrir o cadastro.
if (pixPanel) pixPanel.hidden = true;
if (cardPanel) cardPanel.hidden = true;
// Dados do Pix extraídos do QR Code enviado.
const PIX_KEY = "+5561991614509";

const PIX_PREFIX =
    "00020126430014br.gov.bcb.pix0114" + PIX_KEY +
    "0203Pix520400005303986";

const PIX_SUFFIX =
    "5802BR5925JORGE_GUILHERME_ARAUJO_DO6008BRASILIA" +
    "62290525WZOrcAJq81jeCeup65H7z1TYN";


function crc16Pix(texto) {
    let crc = 0xFFFF;

    for (let i = 0; i < texto.length; i++) {
        crc ^= texto.charCodeAt(i) << 8;

        for (let bit = 0; bit < 8; bit++) {
            crc = (crc & 0x8000)
                ? ((crc << 1) ^ 0x1021) & 0xFFFF
                : (crc << 1) & 0xFFFF;
        }
    }

    return crc.toString(16).toUpperCase().padStart(4, "0");
}


function gerarPayloadPix(valor) {
    const valorFormatado = Number(valor).toFixed(2);

    const campoValor =
        `54${String(valorFormatado.length).padStart(2, "0")}${valorFormatado}`;

    const parcial =
        PIX_PREFIX + campoValor + PIX_SUFFIX + "6304";

    return parcial + crc16Pix(parcial);
}


function atualizarPix() {
    const qr = document.getElementById("pixQrCode");
    const code = document.getElementById("pixCode");
    const amount = document.getElementById("pixAmountLabel");
    const status = document.getElementById("pixStatus");
    const copy = document.getElementById("copyPixCode");

    if (
        !qr ||
        !code ||
        data.planPrice === null ||
        !Number.isFinite(Number(data.planPrice))
    ) {
        return;
    }

    const payload = gerarPayloadPix(data.planPrice);

    code.value = payload;

    if (amount) {
        amount.textContent =
            `Valor do Pix: ${moeda(data.planPrice)}`;
    }

    qr.replaceChildren();

    if (window.QRCode) {
        new window.QRCode(qr, {
            text: payload,
            width: 220,
            height: 220,
            correctLevel: window.QRCode.CorrectLevel.M
        });
    } else {
        qr.textContent =
            "QR Code indisponível. Utilize o código Pix copia e cola.";
    }

    if (status) {
        status.textContent =
            "Confira o valor antes de pagar. A confirmação será manual após a conferência no Banco do Brasil.";
    }

    if (copy) {
        copy.onclick = async () => {
            try {
                await navigator.clipboard.writeText(code.value);

                if (status) {
                    status.textContent = "Código Pix copiado!";
                }
            } catch (error) {
                code.focus();
                code.select();

                if (status) {
                    status.textContent = "Selecione e copie o código Pix.";
                }
            }
        };
    }
}

    function atualizarFormaPagamento() {
    const selecionado = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    if (!selecionado) return;

    paymentMethod = selecionado.value;

    if (pixPanel) {
        pixPanel.hidden = paymentMethod !== "pix";
    }

    if (cardPanel) {
        cardPanel.hidden = paymentMethod !== "card";
    }

    clearError("error5");

    if (paymentMethod === "pix") {
        atualizarPix();
    }

    initializeIcons();
}


    /* =====================================================
       NEO PAY — SEGURANÇA
    ===================================================== */

    // Neste momento o checkout está em modo de desenvolvimento.
    // Nenhuma cobrança real será criada.
    // A confirmação real dependerá de um backend seguro
    // e da integração com um provedor de pagamentos.


    const finishButton =
        document.getElementById("finishRegistration");


    if (finishButton) {

        finishButton.disabled = true;

        finishButton.textContent =
            "Pagamento em configuração";

    }


    /* =====================================================
       VOLTAR ETAPAS
    ===================================================== */

    document.querySelectorAll("[data-back]").forEach(button => {

        button.addEventListener("click", () => {

            const destination =
                Number(button.dataset.back);

            showStep(destination);

        });

    });


    /* =====================================================
       DADOS PÚBLICOS DO CADASTRO
    ===================================================== */

    window.NeoFluxCadastro = {

        getDados: () => ({

            plan: data.plan,

            planPrice: data.planPrice,

            planPriceType: data.planPriceType,

            name: data.name,

            email: data.email,

            phone: data.phone,

            system: data.system,

            company: data.company,
            niche: data.niche,
            terms: data.terms

        }),

        getPlano: () => data.plan,

        getPreco: () => data.planPrice,

        getSistema: () => data.system,

        getEmpresa: () => data.company,
        
        getNicho: () => data.niche,
        
        getFormaPagamento: () => paymentMethod

    };


    /* =====================================================
       ANO DO RODAPÉ
    ===================================================== */

    const year = document.getElementById("year");

    if (year) {

        year.textContent = new Date().getFullYear();

    }


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    await carregarPrecos();

    atualizarFormaPagamento();

    initializeIcons();


    console.info(
        "Neo Flux Cadastro e Neo Pay inicializados."
    );

})();
