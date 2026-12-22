/* =========================================
   CONEXÃO FIREBASE
========================================= */
import {
    auth,
    db,
    firebaseReady
} from "../../firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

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

const NEO_WAVE_URL =
    "https://neoflux2012-debug.github.io/neoflux/neowave.html";

function openNeoWave(mensagem = "Olá, Neo Wave! Quero ajuda com a administração da minha empresa.") {

    const url = new URL(NEO_WAVE_URL);

    url.searchParams.set("mensagem", mensagem);
    url.searchParams.set("origem", "Neo Administração");

    window.location.href = url.toString();
}

if (neoWaveButton) {
    neoWaveButton.addEventListener("click", () => {
        openNeoWave();
    });
}

document.addEventListener("click", event => {

    const waveButton = event.target.closest("[data-wave-prompt]");

    if (!waveButton) return;

    event.preventDefault();

    openNeoWave(waveButton.dataset.wavePrompt);
});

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

/* =====================================================
   NEO ADMINISTRAÇÃO — MÓDULO CLIENTES
   Etapa 1: cadastro, histórico, ficha e navegação
   Armazenamento temporário: localStorage
===================================================== */

(() => {
    "use strict";

    const CLIENT_STORAGE_KEY = "neoAdministracao_clientes_v1";
    const CONTRACT_TEMPLATE_KEY = "neoAdministracao_modeloContrato_v1";

    let clients = [];

    let editingClientId = null;

    let selectedClientId = null;

    /* ================================================
       UTILITÁRIOS
    ================================================ */

    function clientElement(id) {
        return document.getElementById(id);
    }

    function clientPlan() {
        return typeof getCurrentPlan === "function"
            ? getCurrentPlan()
            : "start";
    }

    function clientNotify(message) {
        if (typeof showNotification === "function") {
            showNotification(message);
        } else {
            alert(message);
        }
    }

    function clientMoney(value) {
        return Number(value || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function clientEscape(value) {
        if (typeof escapeHTML === "function") {
            return escapeHTML(value);
        }

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function clientCreateId() {
        if (window.crypto && typeof crypto.randomUUID === "function") {
            return crypto.randomUUID();
        }

        return "cliente_" + Date.now() + "_" +
            Math.random().toString(16).slice(2);
    }

    function clientSaveStorage() {
        try {
            localStorage.setItem(
                CLIENT_STORAGE_KEY,
                JSON.stringify(clients)
            );
        } catch (error) {
            console.error("Erro ao salvar clientes:", error);
            clientNotify("Não foi possível salvar os dados neste navegador.");
        }
    }

    function clientLoadStorage() {
        try {
            const saved = localStorage.getItem(CLIENT_STORAGE_KEY);
            const parsed = saved ? JSON.parse(saved) : [];

            clients = Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error("Erro ao carregar clientes:", error);
            clients = [];
        }
    }

    function clientFormatDate(date) {
        if (!date) return "—";

        const parsed = new Date(date + "T12:00:00");

        if (Number.isNaN(parsed.getTime())) return "—";

        return parsed.toLocaleDateString("pt-BR");
    }

    /* ================================================
       NAVEGAÇÃO INTERNA DO CLIENTES
    ================================================ */

    function openClientView(viewName) {
        const allowedViews = [
            "inicio",
            "cadastro",
            "historico",
            "contratos",
            "pagamentos",
            "campanhas",
            "relatorios"
        ];

        if (!allowedViews.includes(viewName)) return;

        document.querySelectorAll("[data-client-view]").forEach(view => {
            view.hidden = view.dataset.clientView !== viewName;
        });

        if (viewName === "historico") {
            renderClientsTable();
        }

        if (viewName === "relatorios") {
            updateClientReports();
        }

        if (viewName === "pagamentos") {
            updateClientPayments();
        }

        if (viewName === "contratos") {
            updateClientContracts();
        }

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    /* ================================================
       INDICADORES DO PAINEL
    ================================================ */

    function updateClientDashboard() {
        const total = clients.length;

        const active = clients.filter(client =>
            client.status !== "inativo"
        ).length;

        const newClients = clients.filter(client => {
            const created = new Date(client.createdAt);
            const now = new Date();

            return created.getMonth() === now.getMonth() &&
                created.getFullYear() === now.getFullYear();
        }).length;

        const contracts = clients.reduce((sum, client) => {
            return sum + (Array.isArray(client.contracts)
                ? client.contracts.length
                : 0);
        }, 0);

        const values = {
            clientsTotal: total,
            clientsActive: active,
            clientsNew: newClients,
            clientsContracts: contracts
        };

        Object.entries(values).forEach(([id, value]) => {
            const element = clientElement(id);
            if (element) element.textContent = value;
        });
    }

    /* ================================================
       FORMULÁRIO DE CLIENTE
    ================================================ */

    function resetClientForm() {
        const form = clientElement("clientForm");

        if (!form) return;

        form.reset();

        const idField = clientElement("clientId");
        if (idField) idField.value = "";

        editingClientId = null;

        const title = document.querySelector(
            '[data-client-view="cadastro"] h3'
        );

        if (title) title.textContent = "Cadastrar cliente";
    }

    function fillClientForm(client) {
        if (!client) return;

        const fields = {
            clientId: client.id,
            clientName: client.name,
            clientDocument: client.document,
            clientPhone: client.phone,
            clientEmail: client.email,
            clientZip: client.zip,
            clientCity: client.city,
            clientAddress: client.address,
            clientNeighborhood: client.neighborhood,
            clientNotes: client.notes
        };

        Object.entries(fields).forEach(([id, value]) => {
            const field = clientElement(id);
            if (field) field.value = value || "";
        });

        editingClientId = client.id;

        const title = document.querySelector(
            '[data-client-view="cadastro"] h3'
        );

        if (title) title.textContent = "Editar cliente";
    }

    function handleClientFormSubmit(event) {
        event.preventDefault();

        const name = clientElement("clientName")?.value.trim();

        const documentNumber =
            clientElement("clientDocument")?.value.trim();

        const phone = clientElement("clientPhone")?.value.trim();

        if (!name) {
            clientNotify("Informe o nome do cliente.");
            return;
        }

        if (!phone) {
            clientNotify("Informe o telefone ou WhatsApp.");
            return;
        }

        const duplicate = clients.find(client =>
            client.id !== editingClientId &&
            documentNumber &&
            client.document === documentNumber
        );

        if (duplicate) {
            clientNotify("Já existe um cliente cadastrado com esse CPF/CNPJ.");
            return;
        }

        const previousClient = clients.find(client =>
            client.id === editingClientId
        );

        const clientData = {
            id: editingClientId || clientCreateId(),
            name,
            document: documentNumber,
            phone,
            email: clientElement("clientEmail")?.value.trim() || "",
            zip: clientElement("clientZip")?.value.trim() || "",
            city: clientElement("clientCity")?.value.trim() || "",
            address: clientElement("clientAddress")?.value.trim() || "",
            neighborhood:
                clientElement("clientNeighborhood")?.value.trim() || "",
            notes: clientElement("clientNotes")?.value.trim() || "",
            status: previousClient?.status || "ativo",
            contracts: previousClient?.contracts || [],
            createdAt: previousClient?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (editingClientId) {
            clients = clients.map(client =>
                client.id === editingClientId ? clientData : client
            );
        } else {
            clients.push(clientData);
        }

        clientSaveStorage();
        updateClientDashboard();
        renderClientsTable();
        resetClientForm();

        openClientView("historico");

        clientNotify(
            previousClient
                ? "Cadastro do cliente atualizado!"
                : "Cliente cadastrado com sucesso!"
        );
    }

    /* ================================================
       HISTÓRICO E PESQUISA
    ================================================ */

    function renderClientsTable() {
        const tbody = clientElement("clientsTableBody");
        if (!tbody) return;

        const search = (
            clientElement("clientSearch")?.value || ""
        ).trim().toLowerCase();

        const status = clientElement("clientStatusFilter")?.value || "todos";

        const filtered = clients.filter(client => {
            const matchesSearch = [
                client.name,
                client.document,
                client.phone,
                client.email
            ].join(" ").toLowerCase().includes(search);

            const matchesStatus =
                status === "todos" || client.status === status;

            return matchesSearch && matchesStatus;
        });

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="finance-empty">
                        Nenhum cliente encontrado.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtered.map(client => `
            <tr>
                <td>
                    <strong>${clientEscape(client.name)}</strong>
                </td>
                <td>${clientEscape(client.phone || "—")}</td>
                <td>${clientEscape(client.document || "—")}</td>
                <td>
                    <span class="status ${client.status}">
                        ${client.status === "inativo" ? "Inativo" : "Ativo"}
                    </span>
                </td>
                <td>
                    <button
                        type="button"
                        data-client-open-profile="${client.id}"
                        class="client-secondary-button">
                        Ver ficha
                    </button>
                </td>
            </tr>
        `).join("");
    }

    /* ================================================
       FICHA DO CLIENTE
    ================================================ */

    function openClientProfile(clientId) {
        const client = clients.find(item => item.id === clientId);

        if (!client) {
            clientNotify("Cliente não encontrado.");
            return;
        }

        selectedClientId = client.id;

        const panel = clientElement("clientProfilePanel");
        const name = clientElement("clientProfileName");
        const contact = clientElement("clientProfileContact");
        const content = clientElement("clientProfileContent");

        if (name) name.textContent = client.name;

        if (contact) {
            contact.textContent =
                `${client.phone || "Sem telefone"} • ${client.email || "Sem e-mail"}`;
        }

        if (content) {
            content.innerHTML = `
                <div class="client-profile-details">
                    <p><strong>CPF/CNPJ:</strong>
                        ${clientEscape(client.document || "Não informado")}</p>
                    <p><strong>Telefone:</strong>
                        ${clientEscape(client.phone || "Não informado")}</p>
                    <p><strong>E-mail:</strong>
                        ${clientEscape(client.email || "Não informado")}</p>
                    <p><strong>Endereço:</strong>
                        ${clientEscape([
                            client.address,
                            client.neighborhood,
                            client.city,
                            client.zip
                        ].filter(Boolean).join(", ") || "Não informado")}</p>
                    <p><strong>Observações:</strong>
                        ${clientEscape(client.notes || "Nenhuma observação.")}</p>
                    <p><strong>Cliente desde:</strong>
                        ${clientFormatDate(client.createdAt.slice(0, 10))}</p>
                    <p><strong>Contratos:</strong>
                        ${client.contracts?.length || 0}</p>
                </div>

                <div class="client-form-actions">
                    <button type="button"
                        class="client-secondary-button"
                        data-client-edit="${client.id}">
                        Editar cadastro
                    </button>

                    <button type="button"
                        class="client-secondary-button"
                        data-client-toggle-status="${client.id}">
                        ${client.status === "inativo"
                            ? "Reativar cliente"
                            : "Inativar cliente"}
                    </button>
                </div>
            `;
        }

        if (panel) panel.hidden = false;

        if (window.lucide) lucide.createIcons();
    }

    function closeClientProfile() {
        const panel = clientElement("clientProfilePanel");
        if (panel) panel.hidden = true;

        selectedClientId = null;
    }

    function editClient(clientId) {
        const client = clients.find(item => item.id === clientId);
        if (!client) return;

        closeClientProfile();
        fillClientForm(client);
        openClientView("cadastro");
    }

    function toggleClientStatus(clientId) {
        const client = clients.find(item => item.id === clientId);
        if (!client) return;

        client.status = client.status === "inativo" ? "ativo" : "inativo";
        client.updatedAt = new Date().toISOString();

        clientSaveStorage();
        updateClientDashboard();
        renderClientsTable();
        openClientProfile(clientId);

        clientNotify(
            client.status === "ativo"
                ? "Cliente reativado."
                : "Cliente marcado como inativo."
        );
    }

    /* ================================================
       CONTRATOS — BASE PARA PRÓXIMA ETAPA
    ================================================ */

    function updateClientContracts() {
        const tbody = clientElement("clientContractsTable");
        if (!tbody) return;

        const allContracts = clients.flatMap(client =>
            (client.contracts || []).map(contract => ({
                ...contract,
                clientName: client.name
            }))
        );

        if (!allContracts.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="finance-empty">
                        Nenhum contrato cadastrado ainda.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = allContracts.map(contract => `
            <tr>
                <td>${clientEscape(contract.clientName)}</td>
                <td>${clientEscape(contract.description || "—")}</td>
                <td>${clientFormatDate(contract.date)}</td>
                <td>${clientFormatDate(contract.serviceDate)}</td>
                <td>${clientMoney(contract.value)}</td>
                <td>${clientEscape(contract.status || "Em andamento")}</td>
            </tr>
        `).join("");
    }

    /* ================================================
       PAGAMENTOS — BASE PARA PRÓXIMA ETAPA
    ================================================ */

    function updateClientPayments() {
        const tbody = clientElement("clientPaymentsTable");

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="finance-empty">
                        Os pagamentos serão exibidos aqui quando os contratos
                        e parcelas forem implementados.
                    </td>
                </tr>
            `;
        }

        const values = {
            clientPaymentsTotal: clientMoney(0),
            clientPaymentsReceived: clientMoney(0),
            clientPaymentsPending: clientMoney(0),
            clientPaymentsOverdue: clientMoney(0)
        };

        Object.entries(values).forEach(([id, value]) => {
            const element = clientElement(id);
            if (element) element.textContent = value;
        });
    }

    /* ================================================
       RELATÓRIOS INICIAIS
    ================================================ */

    function updateClientReports() {
        const now = new Date();

        const newClients = clients.filter(client => {
            const created = new Date(client.createdAt);

            return created.getMonth() === now.getMonth() &&
                created.getFullYear() === now.getFullYear();
        }).length;

        const contracts = clients.reduce((sum, client) =>
            sum + (client.contracts?.length || 0), 0
        );

        const reportValues = {
            reportReturningClients: 0,
            reportNewClients: newClients,
            reportContracts: contracts,
            reportContractValue: clientMoney(0)
        };

        Object.entries(reportValues).forEach(([id, value]) => {
            const element = clientElement(id);
            if (element) element.textContent = value;
        });
    }

    /* ================================================
       MODELO DE CONTRATO — ELITE
    ================================================ */

    function saveContractTemplate() {
        if (clientPlan() !== "elite") {
            clientNotify("O gerador personalizado de contratos é exclusivo do ELITE.");
            return;
        }

        const name = clientElement("contractTemplateName")?.value.trim();
        const content = clientElement("contractTemplateText")?.value.trim();

        if (!name || !content) {
            clientNotify("Informe o nome e o conteúdo do modelo.");
            return;
        }

        try {
            localStorage.setItem(CONTRACT_TEMPLATE_KEY, JSON.stringify({
                name,
                content,
                updatedAt: new Date().toISOString()
            }));

            clientNotify("Modelo de contrato salvo neste navegador!");
        } catch (error) {
            console.error(error);
            clientNotify("Não foi possível salvar o modelo.");
        }
    }

    function loadContractTemplate() {
        const nameField = clientElement("contractTemplateName");
        const contentField = clientElement("contractTemplateText");

        if (!nameField || !contentField) return;

        try {
            const saved = localStorage.getItem(CONTRACT_TEMPLATE_KEY);
            if (!saved) return;

            const template = JSON.parse(saved);

            nameField.value = template.name || "";
            contentField.value = template.content || "";
        } catch (error) {
            console.error("Erro ao carregar modelo de contrato:", error);
        }
    }

    /* ================================================
       AÇÕES DOS BOTÕES
    ================================================ */

    document.addEventListener("click", event => {
        const viewButton = event.target.closest("[data-client-view-open]");

        if (viewButton) {
            openClientView(viewButton.dataset.clientViewOpen);
            return;
        }

        const actionButton = event.target.closest("[data-client-action]");

        if (actionButton) {
            const action = actionButton.dataset.clientAction;

            switch (action) {
                case "novo-cliente":
                    resetClientForm();
                    openClientView("cadastro");
                    break;

                case "voltar":
                    closeClientProfile();
                    openClientView("inicio");
                    break;

                case "fechar-ficha":
                    closeClientProfile();
                    break;

                case "novo-contrato":
                    openClientView("contratos");
                    clientNotify("Na próxima etapa vamos implementar o cadastro completo de contratos.");
                    break;

                case "abrir-gerador":
                    if (clientPlan() !== "elite") {
                        clientNotify("O gerador de contratos personalizados é exclusivo do plano ELITE.");
                        return;
                    }

                    const generator = clientElement("clientContractGenerator");

                    if (generator) {
                        generator.hidden = false;
                        generator.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });
                    }
                    break;

                case "tutorial-contrato":
                    clientNotify("O tutorial interativo do gerador será implementado na etapa do Neo Wave.");
                    break;

                case "salvar-modelo":
                    saveContractTemplate();
                    break;
            }

            return;
        }

        const profileButton = event.target.closest("[data-client-open-profile]");

        if (profileButton) {
            openClientProfile(profileButton.dataset.clientOpenProfile);
            return;
        }

        const editButton = event.target.closest("[data-client-edit]");

        if (editButton) {
            editClient(editButton.dataset.clientEdit);
            return;
        }

        const statusButton = event.target.closest("[data-client-toggle-status]");

        if (statusButton) {
            toggleClientStatus(statusButton.dataset.clientToggleStatus);
            return;
        }

        const campaignButton = event.target.closest("[data-campaign-type]");

        if (campaignButton) {
            const campaignNames = {
                reativacao: "Reativação de clientes",
                ofertas: "Ofertas especiais",
                fidelizacao: "Fidelização de clientes",
                lembretes: "Lembretes"
            };

            const campaignName =
                campaignNames[campaignButton.dataset.campaignType] ||
                "Campanha";

            clientNotify(
                `${campaignName}: a seleção de clientes e o envio serão implementados na próxima etapa.`
            );
        }
    });

    /* ================================================
       EVENTOS DOS FORMULÁRIOS E FILTROS
    ================================================ */

    const clientForm = clientElement("clientForm");

    if (clientForm) {
        clientForm.addEventListener("submit", handleClientFormSubmit);
    }

    const clientSearch = clientElement("clientSearch");

    if (clientSearch) {
        clientSearch.addEventListener("input", renderClientsTable);
    }

    const clientStatusFilter = clientElement("clientStatusFilter");

    if (clientStatusFilter) {
        clientStatusFilter.addEventListener("change", renderClientsTable);
    }

    /* ================================================
       INICIALIZAÇÃO DO MÓDULO
    ================================================ */

    function initializeClientsModule() {
        clientLoadStorage();
        updateClientDashboard();
        renderClientsTable();
        loadContractTemplate();

        openClientView("inicio");

        console.log("Módulo Clientes inicializado.");
    }

    initializeClientsModule();

})();
/* =========================================
   NEO ADMIN — CADASTRO DE FORNECEDORES
   FIREBASE / FIRESTORE
========================================= */

let supplierCompanyId = null;
let suppliers = [];

const supplierForm = document.getElementById("supplierForm");

const supplierList = document.getElementById("supplierList");

const supplierProductSupplier =
    document.getElementById("supplierProductSupplier");

// Aguarda a autenticação e identifica a empresa
const supplierAuthReady = new Promise(resolve => {

    onAuthStateChanged(auth, async user => {

        if (!user) {
            supplierCompanyId = null;
            resolve(false);
            return;
        }

        try {

            await firebaseReady;

            const userRef = doc(db, "usuarios", user.uid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                throw new Error("Perfil do usuário não encontrado.");
            }

            supplierCompanyId = userSnap.data().empresaId;

            if (!supplierCompanyId) {
                throw new Error("Empresa não identificada.");
            }

            await loadSuppliers();

            resolve(true);

        } catch (error) {

            console.error("Erro ao identificar empresa:", error);

            showNotification(
                "Não foi possível carregar os fornecedores."
            );

            resolve(false);
        }

    }, error => {
        console.error("Erro de autenticação:", error);
        resolve(false);
    });

});

// Carregar fornecedores da empresa
async function loadSuppliers() {

    if (!supplierCompanyId) return;

    const suppliersRef = collection(
        db,
        "empresas",
        supplierCompanyId,
        "fornecedores"
    );

    const snapshot = await getDocs(suppliersRef);

    suppliers = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
    }));

    renderSuppliers();
}

// Mostrar fornecedores cadastrados
function renderSuppliers() {

    if (supplierList) {

        if (!suppliers.length) {

            supplierList.innerHTML =
                "<p>Nenhum fornecedor cadastrado ainda.</p>";

        } else {

            supplierList.innerHTML = suppliers.map(supplier => `
                <div class="supplier-list-item">
                    <strong>${escapeHTML(supplier.name)}</strong>
                    <span>${escapeHTML(supplier.phone || "Sem telefone")}</span>
                    <span>${escapeHTML(supplier.document || "Sem documento")}</span>
                </div>
            `).join("");
        }
    }

    if (supplierProductSupplier) {

        supplierProductSupplier.innerHTML = `
            <option value="">Selecione um fornecedor</option>
            ${suppliers.map(supplier => `
                <option value="${supplier.id}">
                    ${escapeHTML(supplier.name)}
                </option>
            `).join("")}
        `;
    }
}

// Salvar fornecedor
if (supplierForm) {

    supplierForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = document.getElementById("supplierName")
            ?.value.trim();

        const documentNumber = document.getElementById("supplierDocument")
            ?.value.trim();

        const phone = document.getElementById("supplierPhone")
            ?.value.trim();

        const email = document.getElementById("supplierEmail")
            ?.value.trim();

        const notes = document.getElementById("supplierNotes")
            ?.value.trim();

        if (!name) {
            showNotification("Informe o nome do fornecedor.");
            return;
        }

        const authenticated = await supplierAuthReady;

        if (!authenticated || !supplierCompanyId) {
            showNotification("Não foi possível identificar sua empresa.");
            return;
        }

        const submitButton = supplierForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {

            const suppliersRef = collection(
                db,
                "empresas",
                supplierCompanyId,
                "fornecedores"
            );

            await addDoc(suppliersRef, {

                nome: name,
                documento: documentNumber,
                telefone: phone,
                email: email,
                observacoes: notes,
                status: "ativo",

                criadoEm: serverTimestamp(),
                atualizadoEm: serverTimestamp()

            });

            supplierForm.reset();

            await loadSuppliers();

            showNotification("Fornecedor cadastrado com sucesso!");

        } catch (error) {

            console.error("Erro ao cadastrar fornecedor:", error);

            showNotification("Erro ao salvar fornecedor no Firebase.");

        } finally {

            if (submitButton) submitButton.disabled = false;
        }

    });
}

/* =========================================
   NEO ADMIN — NAVEGAÇÃO FORNECEDORES
========================================= */

/* =========================================
   NEO ADMIN — NAVEGAÇÃO FORNECEDORES
========================================= */

document.addEventListener("click", function(event) {

    const backButton = event.target.closest("[data-supplier-back]");

    // VOLTAR AO MENU DE FORNECEDORES
    if (backButton) {

        const menu = document.querySelector(
            "#fornecedores .supplier-menu"
        );

        const subviews = document.querySelectorAll(
            "#fornecedores [data-supplier-view-content]"
        );

        subviews.forEach(section => {
            section.hidden = true;
        });

        if (menu) menu.hidden = false;

        if (window.lucide) lucide.createIcons();

        return;
    }

    const button = event.target.closest("[data-supplier-view]");

    if (!button) return;

    const view = button.dataset.supplierView;

    // GESTÃO INTELIGENTE NEO WAVE
    if (view === "neowave") {

        const mensagem =
            "Analise meus fornecedores e mercadorias. " +
            "Identifique os melhores preços, variações de valores " +
            "e oportunidades de economia para minha empresa.";

        const url = new URL(
            "https://neoflux2012-debug.github.io/neoflux/neowave.html"
        );

        url.searchParams.set("mensagem", mensagem);
        url.searchParams.set("origem", "Neo Administração");

        window.location.href = url.toString();

        return;
    }

    const menu = document.querySelector(
        "#fornecedores .supplier-menu"
    );

    const subviews = document.querySelectorAll(
        "#fornecedores [data-supplier-view-content]"
    );

    subviews.forEach(section => {
        section.hidden =
            section.dataset.supplierViewContent !== view;
    });

    if (menu) menu.hidden = true;

    if (window.lucide) lucide.createIcons();

});
