
/* =========================================
   NEO ADMINISTRAÇÃO
   SISTEMA PRINCIPAL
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
   NAVEGAÇÃO
========================================= */

const pageNames = {
    dashboard: "Visão geral",
    financeiro: "Financeiro",
    clientes: "Clientes",
    fornecedores: "Fornecedores",
    servicos: "Serviços",
    agenda: "Agenda",
    estoque: "Estoque",
    funcionarios: "Funcionários",
    ponto: "Horário de Ponto",
    relatorios: "Relatórios",
    gerencia: "Gerência",
    configuracoes: "Configurações"
};

function openPage(pageId) {

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage || !selectedPage.classList.contains("page")) {
        console.warn("Página não encontrada:", pageId);
        return;
    }

    pages.forEach(page => page.classList.remove("active"));

    selectedPage.classList.add("active");

    if (pageTitle) {
        pageTitle.textContent = pageNames[pageId] || "Neo Administração";
    }

    menuItems.forEach(item => {
        item.classList.toggle("active", item.dataset.page === pageId);
    });

    history.replaceState(null, "", "#" + pageId);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "financeiro") {
        updateFinanceDashboard();
    }
}

menuItems.forEach(item => {
    item.addEventListener("click", () => {
        openPage(item.dataset.page);
    });
});

quickAccessButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (button.dataset.page) {
            openPage(button.dataset.page);
        }
    });
});

function loadInitialPage() {

    const pageFromUrl = window.location.hash.replace("#", "");

    if (pageFromUrl && document.getElementById(pageFromUrl)) {
        openPage(pageFromUrl);
    } else {
        openPage("dashboard");
    }
}


/* =========================================
   NOTIFICAÇÕES
========================================= */

function showNotification(message) {

    let notification = document.getElementById("neoNotification");

    if (!notification) {

        notification = document.createElement("div");

        notification.id = "neoNotification";

        Object.assign(notification.style, {
            position: "fixed",
            top: "25px",
            right: "25px",
            zIndex: "9999",
            background: "#40206D",
            color: "#FFFFFF",
            padding: "15px 22px",
            borderRadius: "12px",
            fontSize: "13px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
            transition: "opacity 0.3s ease"
        });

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

    if (document.getElementById("neoWaveWindow")) {
        return;
    }

    const windowWave = document.createElement("div");

    windowWave.id = "neoWaveWindow";

    Object.assign(windowWave.style, {
        position: "fixed",
        bottom: "90px",
        right: "25px",
        width: "340px",
        maxWidth: "calc(100vw - 30px)",
        background: "#FFFFFF",
        borderRadius: "18px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.18)",
        zIndex: "9998",
        overflow: "hidden"
    });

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
                <p style="font-size:11px;margin-top:5px;">
                    Seu assistente inteligente
                </p>
            </div>
            <button id="closeNeoWave"
                style="background:transparent;color:white;font-size:22px;">
                ×
            </button>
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
   NEO FINANCEIRO
========================================= */


/*
   ATENÇÃO:
   Nesta etapa os dados ficam somente na memória.
   A integração Firebase será implementada depois.
*/

let financeTransactions = [];

let financeChart = null;

let selectedFinanceChart = "line";


/* =========================================
   IDENTIFICAÇÃO DO PLANO
========================================= */

function getCurrentPlan() {

    const planElement = document.getElementById("planName");

    if (!planElement) return "start";

    const plan = planElement.textContent
        .trim()
        .toLowerCase();

    if (plan.includes("elite")) return "elite";

    if (plan.includes("pro")) return "pro";

    return "start";
}


function updatePlanFeatures() {

    const plan = getCurrentPlan();

    document.querySelectorAll("[data-plan-feature]").forEach(element => {

        const feature = element.dataset.planFeature;

        const available =
            feature === "start"
                ? plan === "start"
                : feature === "pro"
                    ? plan === "pro" || plan === "elite"
                    : feature === "elite"
                        ? plan === "elite"
                        : false;

        element.style.display = available ? "" : "none";
    });
}


/* =========================================
   ELEMENTOS FINANCEIROS
========================================= */

const financeModal = document.getElementById("financeModal");

const financeForm = document.getElementById("financeForm");

const financeModalTitle = document.getElementById("financeModalTitle");

const transactionType = document.getElementById("transactionType");

const transactionDescription = document.getElementById("transactionDescription");

const transactionAmount = document.getElementById("transactionAmount");

const transactionDate = document.getElementById("transactionDate");

const transactionCategory = document.getElementById("transactionCategory");

const transactionStatus = document.getElementById("transactionStatus");

const financeTransactionsTable = document.getElementById("financeTransactions");

const financeMonth = document.getElementById("financeMonth");

const financeYear = document.getElementById("financeYear");

const financeTypeFilter = document.getElementById("financeTypeFilter");


/* =========================================
   FORMATAÇÃO
========================================= */

function formatMoney(value) {

    return Number(value || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


/* =========================================
   INICIALIZAR FILTRO DE ANO
========================================= */

function initializeFinanceYears() {

    if (!financeYear) return;

    const currentYear = new Date().getFullYear();

    financeYear.innerHTML = "";

    for (let year = currentYear - 5; year <= currentYear + 2; year++) {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        if (year === currentYear) {
            option.selected = true;
        }

        financeYear.appendChild(option);
    }
}


/* =========================================
   ABRIR MODAL
========================================= */

function openFinanceModal(type = "entrada") {

    if (!financeModal || !financeForm) return;

    financeForm.reset();

    transactionType.value = type;

    financeModalTitle.textContent =
        type === "entrada"
            ? "Nova entrada"
            : "Nova saída";

    transactionDate.value =
        new Date().toLocaleDateString("en-CA");

    transactionStatus.value = "pago";

    financeModal.style.display = "flex";

    document.body.style.overflow = "hidden";
}


function closeFinanceModal() {

    if (!financeModal) return;

    financeModal.style.display = "none";

    document.body.style.overflow = "";
}


/* =========================================
   BOTÕES DO MODAL
========================================= */

const newTransactionButton =
    document.getElementById("newTransactionButton");

const closeFinanceModalButton =
    document.getElementById("closeFinanceModal");

const cancelFinanceModalButton =
    document.getElementById("cancelFinanceModal");


if (newTransactionButton) {

    newTransactionButton.addEventListener("click", () => {
        openFinanceModal("entrada");
    });
}


if (closeFinanceModalButton) {

    closeFinanceModalButton.addEventListener("click", closeFinanceModal);
}


if (cancelFinanceModalButton) {

    cancelFinanceModalButton.addEventListener("click", closeFinanceModal);
}


if (financeModal) {

    financeModal.addEventListener("click", event => {

        if (event.target === financeModal) {
            closeFinanceModal();
        }
    });
}


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeFinanceModal();
    }
});


/* =========================================
   BOTÕES DE ENTRADA E SAÍDA
========================================= */

document.querySelectorAll("[data-finance-type]").forEach(button => {

    button.addEventListener("click", () => {

        openFinanceModal(button.dataset.financeType);

    });
});


/* =========================================
   CADASTRAR MOVIMENTAÇÃO
========================================= */

if (financeForm) {

    financeForm.addEventListener("submit", event => {

        event.preventDefault();

        const description = transactionDescription.value.trim();

        const amount = Number(transactionAmount.value);

        const date = transactionDate.value;

        const category = transactionCategory.value;

        const type = transactionType.value;

        const status = transactionStatus.value;

        if (!description || !date || !category || !type) {

            showNotification("Preencha todos os campos.");

            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {

            showNotification("Informe um valor válido.");

            return;
        }

        const transaction = {

            id: crypto.randomUUID(),

            description,

            amount,

            date,

            category,

            type,

            status,

            origin: "Manual",

            createdAt: new Date().toISOString()

        };

        financeTransactions.push(transaction);

        closeFinanceModal();

        updateFinanceDashboard();

        showNotification("Movimentação registrada com sucesso!");
    });
}


/* =========================================
   FILTRAR MOVIMENTAÇÕES
========================================= */

function getFilteredTransactions() {

    let filtered = [...financeTransactions];

    const month = financeMonth?.value ?? "all";

    const year = financeYear?.value ?? String(new Date().getFullYear());

    const type = financeTypeFilter?.value ?? "todas";

    filtered = filtered.filter(transaction => {

        const date = new Date(transaction.date + "T12:00:00");

        const matchesMonth =
            month === "all" || date.getMonth() === Number(month);

        const matchesYear =
            date.getFullYear() === Number(year);

        const matchesType =
            type === "todas" || transaction.type === type;

        return matchesMonth && matchesYear && matchesType;
    });

    return filtered.sort((a, b) =>
        b.date.localeCompare(a.date)
    );
}


/* =========================================
   ATUALIZAR INDICADORES
========================================= */

function updateFinanceSummary() {

    const transactions = getFilteredTransactions();

    const income = transactions
        .filter(item => item.type === "entrada" && item.status === "pago")
        .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "saida" && item.status === "pago")
        .reduce((total, item) => total + item.amount, 0);

    const receivable = transactions
        .filter(item => item.type === "entrada" && item.status === "pendente")
        .reduce((total, item) => total + item.amount, 0);

    const payable = transactions
        .filter(item => item.type === "saida" && item.status === "pendente")
        .reduce((total, item) => total + item.amount, 0);

    const balance = income - expenses;

    const values = {

        financeIncome: formatMoney(income),

        financeExpenses: formatMoney(expenses),

        financeBalance: formatMoney(balance),

        financePending: formatMoney(receivable),

        financeAccountsReceivable: formatMoney(receivable),

        financeAccountsPayable: formatMoney(payable)

    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    });
}


/* =========================================
   ATUALIZAR HISTÓRICO
========================================= */

function updateFinanceTable() {

    if (!financeTransactionsTable) return;

    const transactions = getFilteredTransactions();

    if (!transactions.length) {

        financeTransactionsTable.innerHTML = `
            <tr>
                <td colspan="6" class="finance-empty">
                    Nenhuma movimentação cadastrada.
                </td>
            </tr>
        `;

        return;
    }

    financeTransactionsTable.innerHTML = transactions.map(item => {

        const formattedDate = new Date(
            item.date + "T12:00:00"
        ).toLocaleDateString("pt-BR");

        const statusText =
            item.status === "pago"
                ? item.type === "entrada" ? "Recebido" : "Pago"
                : "Pendente";

        return `
            <tr>

                <td>${escapeHTML(item.description)}</td>

                <td>${escapeHTML(item.category)}</td>

                <td>${formattedDate}</td>

                <td>${escapeHTML(item.origin)}</td>

                <td>
                    ${formatMoney(item.amount)}
                </td>

                <td>
                    <span class="status ${item.status}">
                        ${statusText}
                    </span>
                </td>

            </tr>
        `;

    }).join("");
}


/* =========================================
   DADOS DOS GRÁFICOS
========================================= */

function getFinanceChartData() {

    const transactions = getFilteredTransactions();

    const labels = [
        "Jan", "Fev", "Mar", "Abr",
        "Mai", "Jun", "Jul", "Ago",
        "Set", "Out", "Nov", "Dez"
    ];

    const year = Number(
        financeYear?.value || new Date().getFullYear()
    );

    const monthlyIncome = Array(12).fill(0);

    const monthlyExpenses = Array(12).fill(0);

    transactions.forEach(item => {

        const date = new Date(item.date + "T12:00:00");

        const month = date.getMonth();

        if (item.status !== "pago") return;

        if (item.type === "entrada") {
            monthlyIncome[month] += item.amount;
        } else {
            monthlyExpenses[month] += item.amount;
        }

    });

    return {
        labels,
        monthlyIncome,
        monthlyExpenses,
        year
    };
}


/* =========================================
   CRIAR GRÁFICO
========================================= */

function renderFinanceChart() {

    const canvas = document.getElementById("financeChart");

    if (!canvas) return;

    if (typeof Chart === "undefined") {

        showNotification("Biblioteca de gráficos não carregada.");

        return;
    }

    const plan = getCurrentPlan();

    if (plan === "start") return;

    const data = getFinanceChartData();

    const chartType = selectedFinanceChart;

    let chartConfig;

    if (chartType === "line") {

        chartConfig = {

            type: "line",

            data: {

                labels: data.labels,

                datasets: [

                    {
                        label: "Entradas",
                        data: data.monthlyIncome,
                        borderColor: "#20A365",
                        backgroundColor: "rgba(32,163,101,0.10)",
                        fill: true,
                        tension: 0.4
                    },

                    {
                        label: "Saídas",
                        data: data.monthlyExpenses,
                        borderColor: "#D94B5E",
                        backgroundColor: "rgba(217,75,94,0.08)",
                        fill: true,
                        tension: 0.4
                    }

                ]
            }
        };

    } else if (chartType === "bar") {

        chartConfig = {

            type: "bar",

            data: {

                labels: data.labels,

                datasets: [

                    {
                        label: "Entradas",
                        data: data.monthlyIncome,
                        backgroundColor: "#20A365",
                        borderRadius: 7
                    },

                    {
                        label: "Saídas",
                        data: data.monthlyExpenses,
                        backgroundColor: "#D94B5E",
                        borderRadius: 7
                    }

                ]
            }
        };

    } else {

        const categories = {};

        getFilteredTransactions()
            .filter(item => item.type === "saida" && item.status === "pago")
            .forEach(item => {

                categories[item.category] =
                    (categories[item.category] || 0) + item.amount;

            });

        chartConfig = {

            type: "pie",

            data: {

                labels: Object.keys(categories),

                datasets: [{
                    data: Object.values(categories),
                    backgroundColor: [
                        "#6134A0",
                        "#8A60C7",
                        "#20A365",
                        "#E6A23C",
                        "#D94B5E",
                        "#4185C5",
                        "#A18A72",
                        "#85808D"
                    ],
                    borderWidth: 2,
                    borderColor: "#FFFFFF"
                }]

            }

        };
    }

    const options = {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {
                position: "bottom"
            },

            tooltip: {

                callbacks: {

                    label: context => {

                        const value = context.parsed.y ?? context.parsed;

                        return `${context.dataset?.label || context.label}: ${formatMoney(value)}`;
                    }

                }

            }

        },

        scales: chartType === "pie" ? {} : {

            y: {
                beginAtZero: true,
                ticks: {
                    callback: value => formatMoney(value)
                }
            }

        }

    };

    if (financeChart) {
        financeChart.destroy();
    }

    financeChart = new Chart(canvas, {
        ...chartConfig,
        options
    });
}


/* =========================================
   SELETOR DE GRÁFICOS
========================================= */

document.querySelectorAll("[data-finance-chart]").forEach(button => {

    button.addEventListener("click", () => {

        const plan = getCurrentPlan();

        if (plan === "start") {

            showNotification("Os gráficos estão disponíveis nos planos PRO e ELITE.");

            return;
        }

        selectedFinanceChart = button.dataset.financeChart;

        document.querySelectorAll("[data-finance-chart]").forEach(item => {

            item.classList.toggle("active", item === button);

        });

        renderFinanceChart();
    });
});


/* =========================================
   ATUALIZAR DASHBOARD
========================================= */

function updateFinanceDashboard() {

    updatePlanFeatures();

    updateFinanceSummary();

    updateFinanceTable();

    renderFinanceChart();
}


/* =========================================
   ATUALIZAÇÃO DOS FILTROS
========================================= */

[financeMonth, financeYear, financeTypeFilter].forEach(element => {

    if (element) {

        element.addEventListener("change", () => {

            updateFinanceDashboard();

        });

    }

});


/* =========================================
   INICIALIZAÇÃO
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    initializeFinanceYears();

    updatePlanFeatures();

    loadInitialPage();

    updateFinanceDashboard();

    if (window.lucide) {
        lucide.createIcons();
    }

    console.log("Neo Administração iniciado com sucesso!");

});

/* =====================================================
   NEO FINANCEIRO — NAVEGAÇÃO E FUNCIONALIDADES
   Complemento do sistema financeiro novo.
===================================================== */

/* ---------- 1. RECUPERAR DADOS SALVOS ---------- */

const FINANCE_STORAGE_KEY = "neoFinanceTransactions";

try {
    const savedFinance = localStorage.getItem(FINANCE_STORAGE_KEY);

    if (savedFinance) {
        const parsedFinance = JSON.parse(savedFinance);

        if (Array.isArray(parsedFinance)) {
            financeTransactions = parsedFinance;
        }
    }
} catch (error) {
    console.error("Erro ao recuperar dados financeiros:", error);
}


/* ---------- 2. NAVEGAÇÃO DAS ABAS ---------- */

function openFinanceTab(tabName) {

    const views = document.querySelectorAll(
        "#financeiro .finance-view"
    );

    const buttons = document.querySelectorAll(
        "#financeiro [data-finance-tab]"
    );

    const selectedView = document.getElementById(
        "financeView" + tabName.charAt(0).toUpperCase() + tabName.slice(1)
    );

    if (!selectedView) {
        console.warn("Área financeira não encontrada:", tabName);
        return;
    }

    views.forEach(view => view.classList.remove("active"));

    selectedView.classList.add("active");

    buttons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.financeTab === tabName
        );
    });

    if (tabName === "movimentacoes") {
        renderFinanceMovementTable();
    }

    if (tabName === "pagar") {
        renderFinancePayableTable();
    }

    if (tabName === "receber") {
        renderFinanceReceivableTable();
    }

    if (tabName === "fluxo") {
        renderFinanceCashFlow();
    }

    if (tabName === "relatorios") {
        renderFinanceChart();
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}


/* ---------- 3. CLIQUES NAS ABAS E CARDS ---------- */

document.addEventListener("click", event => {

    const tabButton = event.target.closest(
        "#financeiro [data-finance-tab]"
    );

    if (tabButton) {
        openFinanceTab(tabButton.dataset.financeTab);
        return;
    }

    const actionButton = event.target.closest(
        "#financeiro [data-finance-action]"
    );

    if (actionButton) {

        const action = actionButton.dataset.financeAction;

        if (action === "entrada") {
            openFinanceModal("entrada");
        }

        if (action === "saida" || action === "despesa") {
            openFinanceModal("saida");
        }

        if (action === "receber") {
            openFinanceModal("entrada");

            if (transactionStatus) {
                transactionStatus.value = "pendente";
            }
        }

        return;
    }

});


/* ---------- 4. BOTÃO NOVA MOVIMENTAÇÃO ---------- */

const newMovementButton =
    document.getElementById("newMovementButton");

if (newMovementButton) {
    newMovementButton.addEventListener("click", () => {
        openFinanceModal("entrada");
    });
}


/* ---------- 5. SALVAR DADOS ---------- */

function saveFinanceTransactions() {

    try {
        localStorage.setItem(
            FINANCE_STORAGE_KEY,
            JSON.stringify(financeTransactions)
        );
    } catch (error) {
        console.error("Erro ao salvar movimentações:", error);

        showNotification(
            "Não foi possível salvar os dados neste navegador."
        );
    }
}


/* ---------- 6. FUNÇÃO AUXILIAR PARA TABELAS ---------- */

function getFinanceStatusLabel(item) {

    if (item.status === "pago") {
        return item.type === "entrada" ? "Recebido" : "Pago";
    }

    return "Pendente";
}

function getFinanceTableRow(item, columns) {

    const date = new Date(
        item.date + "T12:00:00"
    ).toLocaleDateString("pt-BR");

    const status = getFinanceStatusLabel(item);

    return `
        <tr>
            ${columns(item, date, status)}
        </tr>
    `;
}


/* ---------- 7. TABELA DE MOVIMENTAÇÕES ---------- */

function renderFinanceMovementTable() {

    const tbody = document.getElementById(
        "financeMovementTable"
    );

    if (!tbody) return;

    const transactions = getFilteredTransactions();

    if (!transactions.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="finance-empty">
                    Nenhuma movimentação encontrada.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = transactions.map(item => {

        return getFinanceTableRow(item, (item, date, status) => `
            <td>${escapeHTML(item.description)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${date}</td>
            <td>${escapeHTML(item.origin || "Manual")}</td>
            <td>${formatMoney(item.amount)}</td>
            <td>
                <span class="status ${item.status}">
                    ${status}
                </span>
            </td>
        `);

    }).join("");
}


/* ---------- 8. CONTAS A PAGAR ---------- */

function renderFinancePayableTable() {

    const tbody = document.getElementById(
        "financePayableTable"
    );

    if (!tbody) return;

    const expenses = financeTransactions
        .filter(item => item.type === "saida");

    if (!expenses.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="finance-empty">
                    Nenhuma conta cadastrada.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = expenses
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(item => {

            return getFinanceTableRow(item, (item, date, status) => `
                <td>${escapeHTML(item.description)}</td>
                <td>${escapeHTML(item.category)}</td>
                <td>${date}</td>
                <td>${formatMoney(item.amount)}</td>
                <td>
                    <span class="status ${item.status}">
                        ${status}
                    </span>
                </td>
                <td>
                    ${item.status === "pendente"
                        ? `<button type="button"
                            class="btn-success"
                            data-finance-mark-paid="${item.id}">
                            Marcar como paga
                           </button>`
                        : "—"}
                </td>
            `);

        }).join("");
}


/* ---------- 9. CONTAS A RECEBER ---------- */

function renderFinanceReceivableTable() {

    const tbody = document.getElementById(
        "financeReceivableTable"
    );

    if (!tbody) return;

    const income = financeTransactions
        .filter(item => item.type === "entrada");

    if (!income.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="finance-empty">
                    Nenhum recebimento cadastrado.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = income
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(item => {

            return getFinanceTableRow(item, (item, date, status) => `
                <td>${escapeHTML(item.description)}</td>
                <td>${escapeHTML(item.category)}</td>
                <td>${date}</td>
                <td>${formatMoney(item.amount)}</td>
                <td>${item.status === "pendente"
                    ? formatMoney(item.amount)
                    : formatMoney(0)}</td>
                <td>
                    <span class="status ${item.status}">
                        ${status}
                    </span>
                    ${item.status === "pendente"
                        ? `<button type="button"
                            class="btn-success"
                            data-finance-mark-paid="${item.id}">
                            Receber
                           </button>`
                        : ""}
                </td>
            `);

        }).join("");
}


/* ---------- 10. MARCAR CONTA COMO PAGA OU RECEBIDA ---------- */

document.addEventListener("click", event => {

    const button = event.target.closest(
        "[data-finance-mark-paid]"
    );

    if (!button) return;

    const transaction = financeTransactions.find(
        item => item.id === button.dataset.financeMarkPaid
    );

    if (!transaction) return;

    transaction.status = "pago";

    saveFinanceTransactions();

    updateFinanceDashboard();

    renderFinanceMovementTable();
    renderFinancePayableTable();
    renderFinanceReceivableTable();
    renderFinanceCashFlow();

    showNotification("Pagamento atualizado com sucesso!");
});


/* ---------- 11. FLUXO DE CAIXA ---------- */

function renderFinanceCashFlow() {

    const tbody = document.getElementById(
        "financeCashFlowTable"
    );

    if (!tbody) return;

    const transactions = financeTransactions
        .filter(item => item.status === "pago")
        .sort((a, b) => a.date.localeCompare(b.date));

    let balance = 0;
    let totalIncome = 0;
    let totalExpenses = 0;

    if (!transactions.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="finance-empty">
                    Nenhuma movimentação encontrada.
                </td>
            </tr>
        `;

    } else {

        tbody.innerHTML = transactions.map(item => {

            let income = 0;
            let expense = 0;

            if (item.type === "entrada") {
                income = item.amount;
                totalIncome += income;
            } else {
                expense = item.amount;
                totalExpenses += expense;
            }

            balance += income - expense;

            const date = new Date(
                item.date + "T12:00:00"
            ).toLocaleDateString("pt-BR");

            return `
                <tr>
                    <td>${date}</td>
                    <td>${escapeHTML(item.description)}</td>
                    <td>${income ? formatMoney(income) : "—"}</td>
                    <td>${expense ? formatMoney(expense) : "—"}</td>
                    <td>${formatMoney(balance)}</td>
                </tr>
            `;

        }).join("");
    }

    const opening = document.getElementById(
        "financeOpeningBalance"
    );

    const cashIn = document.getElementById("financeCashIn");
    const cashOut = document.getElementById("financeCashOut");
    const closing = document.getElementById("financeClosingBalance");

    if (opening) opening.textContent = formatMoney(0);
    if (cashIn) cashIn.textContent = formatMoney(totalIncome);
    if (cashOut) cashOut.textContent = formatMoney(totalExpenses);
    if (closing) closing.textContent = formatMoney(balance);
}


/* ---------- 12. ATUALIZAR CONTAS E RECEBIMENTOS ---------- */

function updateFinanceExtraSummary() {

    const expenses = financeTransactions.filter(
        item => item.type === "saida"
    );

    const income = financeTransactions.filter(
        item => item.type === "entrada"
    );

    const pendingExpenses = expenses
        .filter(item => item.status === "pendente")
        .reduce((total, item) => total + item.amount, 0);

    const pendingIncome = income
        .filter(item => item.status === "pendente")
        .reduce((total, item) => total + item.amount, 0);

    const paidExpenses = expenses
        .filter(item => item.status === "pago")
        .reduce((total, item) => total + item.amount, 0);

    const receivedIncome = income
        .filter(item => item.status === "pago")
        .reduce((total, item) => total + item.amount, 0);

    const values = {
        financeAccountsPayable: pendingExpenses,
        financeAccountsReceivable: pendingIncome,
        financePaidExpenses: paidExpenses,
        financeReceivedMonth: receivedIncome
    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = formatMoney(value);
        }
    });
}


/* ---------- 13. ALERTAS FINANCEIROS ---------- */

function renderFinanceAlerts() {

    const container = document.getElementById("financeAlerts");

    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = financeTransactions.filter(item => {

        if (item.status !== "pendente") return false;

        const dueDate = new Date(item.date + "T00:00:00");

        return dueDate < today;
    });

    if (!overdue.length) {

        container.innerHTML = `
            <div class="finance-empty-state">
                <i data-lucide="bell-ring"></i>
                <p>Nenhum alerta financeiro no momento.</p>
            </div>
        `;

    } else {

        container.innerHTML = overdue.slice(0, 5).map(item => `
            <div class="finance-alert-item">
                <strong>${escapeHTML(item.description)}</strong>
                <span>${formatMoney(item.amount)}</span>
                <small>
                    ${item.type === "entrada"
                        ? "Recebimento atrasado"
                        : "Conta vencida"}
                </small>
            </div>
        `).join("");
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}


/* ---------- 14. ATUALIZAÇÃO COMPLETA DO DASHBOARD ---------- */

/*
   Esta versão substitui a função antiga.
   Também salva os registros e atualiza as novas tabelas.
*/

function updateFinanceDashboard() {

    saveFinanceTransactions();

    updatePlanFeatures();

    updateFinanceSummary();

    updateFinanceTable();

    updateFinanceExtraSummary();

    renderFinanceChart();

    renderFinanceMovementTable();

    renderFinancePayableTable();

    renderFinanceReceivableTable();

    renderFinanceCashFlow();

    renderFinanceAlerts();
}


/* ---------- 15. FILTROS ---------- */

const financeSearch = document.getElementById("financeSearch");

if (financeSearch) {

    financeSearch.addEventListener("input", () => {

        const search = financeSearch.value
            .trim()
            .toLowerCase();

        const tbody = document.getElementById(
            "financeMovementTable"
        );

        if (!tbody) return;

        const transactions = getFilteredTransactions()
            .filter(item =>
                item.description.toLowerCase().includes(search) ||
                item.category.toLowerCase().includes(search)
            );

        if (!transactions.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="finance-empty">
                        Nenhum resultado encontrado.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = transactions.map(item => {

            return getFinanceTableRow(item, (item, date, status) => `
                <td>${escapeHTML(item.description)}</td>
                <td>${escapeHTML(item.category)}</td>
                <td>${date}</td>
                <td>${escapeHTML(item.origin || "Manual")}</td>
                <td>${formatMoney(item.amount)}</td>
                <td>
                    <span class="status ${item.status}">
                        ${status}
                    </span>
                </td>
            `);

        }).join("");
    });
}


/* ---------- 16. BOTÕES DE RELATÓRIOS ---------- */

document.querySelectorAll("[data-finance-report]").forEach(button => {

    button.addEventListener("click", () => {

        const report = button.dataset.financeReport;

        if (getCurrentPlan() === "start") {
            showNotification(
                "Os relatórios avançados estão disponíveis nos planos PRO e ELITE."
            );
            return;
        }

        if (report === "receitas") {
            selectedFinanceChart = "bar";
        }

        if (report === "despesas") {
            selectedFinanceChart = "pie";
        }

        if (report === "resultado") {
            selectedFinanceChart = "line";
        }

        renderFinanceChart();

        showNotification("Relatório atualizado.");
    });
});


/* ---------- 17. INICIALIZAÇÃO FINAL ---------- */

document.addEventListener("DOMContentLoaded", () => {

    updateFinanceDashboard();

    openFinanceTab("dashboard");

    if (window.lucide) {
        lucide.createIcons();
    }

});
