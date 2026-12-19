
/* =========================================
   NEO ADMINISTRAÇÃO
   ARQUIVO PRINCIPAL DE FUNCIONALIDADES
========================================= */


/* =========================================
   ELEMENTOS PRINCIPAIS
========================================= */

const menuItems = document.querySelectorAll(".menu-item");
const quickAccessButtons = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page");

const pageTitle = document.getElementById("pageTitle");
const neoWaveButton = document.getElementById("neoWaveButton");
const notificationButton = document.getElementById("notificationButton");


/* =========================================
   NOMES DAS PÁGINAS
========================================= */

const pageNames = {
    dashboard: "Visão geral",
    financeiro: "Financeiro",
    clientes: "Clientes",
    fornecedores: "Fornecedores",
    servicos: "Serviços",
    agenda: "Agenda",
    estoque: "Estoque",
    relatorios: "Relatórios",
    gerencia: "Gerência",
    configuracoes: "Configurações"
};


/* =========================================
   NAVEGAÇÃO ENTRE AS PÁGINAS
========================================= */

function openPage(pageId) {

    const selectedPage = document.getElementById(pageId);

    // Verifica se a página existe
    if (!selectedPage || !selectedPage.classList.contains("page")) {
        console.warn("Página não encontrada:", pageId);
        return;
    }

    // Esconde todas as páginas
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // Mostra a página selecionada
    selectedPage.classList.add("active");

    // Atualiza o título
    if (pageTitle) {
        pageTitle.textContent = pageNames[pageId] || "Neo Administração";
    }

    // Atualiza o menu lateral
    menuItems.forEach(item => {
        item.classList.remove("active");

        if (item.dataset.page === pageId) {
            item.classList.add("active");
        }
    });

    // Atualiza a identificação da página no navegador
    history.replaceState(null, "", "#" + pageId);

    // Retorna a tela para o início
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================
   CLIQUES NO MENU LATERAL
========================================= */

menuItems.forEach(item => {

    item.addEventListener("click", () => {

        const pageId = item.dataset.page;

        openPage(pageId);

    });

});


/* =========================================
   BOTÕES DE ACESSO RÁPIDO
========================================= */

quickAccessButtons.forEach(button => {

    button.addEventListener("click", () => {

        const pageId = button.dataset.page;

        if (pageId) {
            openPage(pageId);
        }

    });

});


/* =========================================
   ABRIR PÁGINA PELO ENDEREÇO
========================================= */

function loadInitialPage() {

    const pageFromUrl = window.location.hash.replace("#", "");

    if (pageFromUrl && document.getElementById(pageFromUrl)) {
        openPage(pageFromUrl);
    } else {
        openPage("dashboard");
    }

}


/* =========================================
   SISTEMA DE NOTIFICAÇÕES
========================================= */

function showNotification(message) {

    let notification = document.getElementById("neoNotification");

    if (!notification) {

        notification = document.createElement("div");

        notification.id = "neoNotification";

        notification.style.position = "fixed";
        notification.style.top = "25px";
        notification.style.right = "25px";
        notification.style.zIndex = "9999";
        notification.style.background = "#40206D";
        notification.style.color = "#FFFFFF";
        notification.style.padding = "15px 22px";
        notification.style.borderRadius = "12px";
        notification.style.fontSize = "13px";
        notification.style.boxShadow = "0 6px 20px rgba(0,0,0,0.15)";
        notification.style.transition = "opacity 0.3s ease";

        document.body.appendChild(notification);

    }

    notification.textContent = message;
    notification.style.opacity = "1";

    clearTimeout(notification.timeout);

    notification.timeout = setTimeout(() => {
        notification.style.opacity = "0";
    }, 3000);

}


if (notificationButton) {

    notificationButton.addEventListener("click", () => {

        showNotification("Você não possui novas notificações.");

    });

}


/* =========================================
   NEO WAVE
========================================= */

function openNeoWave() {

    // Evita criar várias janelas
    if (document.getElementById("neoWaveWindow")) {
        return;
    }

    const windowWave = document.createElement("div");

    windowWave.id = "neoWaveWindow";

    windowWave.style.position = "fixed";
    windowWave.style.bottom = "90px";
    windowWave.style.right = "25px";
    windowWave.style.width = "340px";
    windowWave.style.maxWidth = "calc(100vw - 30px)";
    windowWave.style.background = "#FFFFFF";
    windowWave.style.borderRadius = "18px";
    windowWave.style.boxShadow = "0 10px 40px rgba(0,0,0,0.18)";
    windowWave.style.zIndex = "9998";
    windowWave.style.overflow = "hidden";

    windowWave.innerHTML = `
        <div style="
            background:linear-gradient(110deg,#40206D,#8551C1);
            padding:20px;
            color:white;
            display:flex;
            align-items:center;
            justify-content:space-between;
        ">

            <div>
                <strong style="font-size:16px;">✦ Neo Wave</strong>
                <p style="font-size:11px;margin-top:5px;opacity:.85;">
                    Seu assistente inteligente
                </p>
            </div>

            <button id="closeNeoWave" style="
                background:transparent;
                color:white;
                font-size:22px;
                border:none;
                cursor:pointer;
            ">×</button>

        </div>

        <div style="padding:22px;">

            <div style="
                background:#F6F1FB;
                padding:15px;
                border-radius:12px;
                color:#40206D;
                font-size:13px;
                line-height:1.6;
            ">
                Olá! 👋 Eu sou o Neo Wave.

                <br><br>

                Estou aqui para ajudar você a administrar sua empresa.

                <br><br>

                Em breve teremos minhas ferramentas inteligentes disponíveis!
            </div>

            <p style="
                font-size:10px;
                color:#999;
                margin-top:15px;
                text-align:center;
            ">
                Neo Administração • Assistente inteligente
            </p>

        </div>
    `;

    document.body.appendChild(windowWave);

    document.getElementById("closeNeoWave").addEventListener("click", () => {
        windowWave.remove();
    });

}


if (neoWaveButton) {

    neoWaveButton.addEventListener("click", openNeoWave);

}


/* =========================================
   INICIALIZAÇÃO DO SISTEMA
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    loadInitialPage();

    // Inicializa os ícones
    if (window.lucide) {
        lucide.createIcons();
    }

    console.log("Neo Administração iniciado com sucesso!");

});
