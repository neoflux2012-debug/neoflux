
(() => {
    "use strict";

    /* =====================================================
       ELEMENTOS
    ===================================================== */

    const steps = [...document.querySelectorAll(".step")];

    const labels = [...document.querySelectorAll("[data-label]")];

    const progress = document.getElementById("progress");

    const data = {
        plan: "",
        name: "",
        email: "",
        phone: "",
        password: "",
        system: "",
        company: "",
        terms: false
    };


    /* =====================================================
       ELEMENTOS AUXILIARES
    ===================================================== */

    const getValue = id =>
        document.getElementById(id)?.value.trim() || "";

    const showError = (id, message) => {
        const element = document.getElementById(id);
        if (element) element.textContent = message;
    };

    const clearError = id => showError(id, "");


    /* =====================================================
       NAVEGAÇÃO ENTRE ETAPAS
    ===================================================== */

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

    document.getElementById("next1").addEventListener("click", () => {

        clearError("error1");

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

        data.plan = selected.value;

        showStep(2);

    });


    /* =====================================================
       ETAPA 2 — CRIAÇÃO DO ACESSO
    ===================================================== */

    document.getElementById("next2").addEventListener("click", () => {

        clearError("error2");

        const name = getValue("name");
        const email = getValue("email");
        const phone = getValue("phone");
        const password = document.getElementById("password").value;

        const terms = document.getElementById("terms").checked;

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!name) {
            showError("error2", "Informe seu nome completo.");
            document.getElementById("name").focus();
            return;
        }

        if (!emailValid) {
            showError("error2", "Digite um e-mail válido.");
            document.getElementById("email").focus();
            return;
        }

        if (!phone) {
            showError("error2", "Informe seu telefone ou WhatsApp.");
            document.getElementById("phone").focus();
            return;
        }

        if (password.length < 6) {
            showError(
                "error2",
                "A senha precisa ter pelo menos 6 caracteres."
            );
            document.getElementById("password").focus();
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
        data.password = password;
        data.terms = true;

        showStep(3);

    });


    /* =====================================================
       ETAPA 3 — ESCOLHA DO SISTEMA
    ===================================================== */

    const servicesInfo = document.getElementById("servicesInfo");

    document.querySelectorAll('input[name="system"]').forEach(input => {

        input.addEventListener("change", () => {

            data.system = input.value;

            if (servicesInfo) {
                servicesInfo.hidden = input.value !== "servicos";
            }

            clearError("error3");

            initializeIcons();

        });

    });


    document.getElementById("next3").addEventListener("click", () => {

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

    document.getElementById("next4").addEventListener("click", () => {

        clearError("error4");

        const company = getValue("company");

        if (!company) {
            showError(
                "error4",
                "Informe o nome da sua empresa."
            );
            document.getElementById("company").focus();
            return;
        }

        data.company = company;

        updateSummary();

        showStep(5);

    });


    /* =====================================================
       ETAPA 5 — RESUMO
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

    }


    /* =====================================================
       VOLTAR ETAPAS
    ===================================================== */

    document.querySelectorAll("[data-back]").forEach(button => {

        button.addEventListener("click", () => {

            const destination = Number(button.dataset.back);

            showStep(destination);

        });

    });


    /* =====================================================
       RESUMO DAS ESCOLHAS PARA INTEGRAÇÃO FUTURA
    ===================================================== */

    window.NeoFluxCadastro = {

        getDados: () => ({
            ...data,
            password: undefined
        }),

        getPlano: () => data.plan,

        getSistema: () => data.system,

        getEmpresa: () => data.company

    };


    /* =====================================================
       ANO DO RODAPÉ
    ===================================================== */

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    /* =====================================================
       ÍCONES
    ===================================================== */

    function initializeIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }

    initializeIcons();


    console.info("Neo Flux Cadastro inicializado.");

})();
