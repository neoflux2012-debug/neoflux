
/* =====================================================
   NEO WAVE — MOTOR DE INTELIGÊNCIA
   Interpretação, contexto e níveis de acesso
===================================================== */


/* =====================================================
   1. CAPACIDADES DOS PLANOS
===================================================== */

export const NEO_WAVE_PLANS = {

  start: {
    name: "Start",
    support: true,
    consultations: false,
    basicActions: false,
    advancedAnalysis: false,
    automation: false
  },

  pro: {
    name: "Pro",
    support: true,
    consultations: true,
    basicActions: true,
    advancedAnalysis: false,
    automation: false
  },

  elite: {
    name: "Elite",
    support: true,
    consultations: true,
    basicActions: true,
    advancedAnalysis: true,
    automation: true
  }

};


/* =====================================================
   2. NORMALIZAÇÃO
===================================================== */

export function normalizeText(text) {

  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[!?.,;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

}


/* =====================================================
   3. IDENTIFICAR O PLANO
===================================================== */

export function getPlanCapabilities(plan) {

  const normalizedPlan = normalizeText(plan);

  return NEO_WAVE_PLANS[normalizedPlan] ||
    NEO_WAVE_PLANS.start;

}


/* =====================================================
   4. IDENTIFICAR A INTENÇÃO
===================================================== */

export function analyzeIntent(message) {

  const text = normalizeText(message);

  const rules = [

    {
      intent: "greeting",
      patterns: [
        /^oi$/,
        /^ola$/,
        /^bom dia$/,
        /^boa tarde$/,
        /^boa noite$/,
        /^opa$/,
        /^e ai$/
      ]
    },

    {
      intent: "thanks",
      patterns: [
        /obrigad/,
        /valeu/,
        /agradeco/
      ]
    },

    {
      intent: "goodbye",
      patterns: [
        /tchau/,
        /ate mais/,
        /ate logo/
      ]
    },

    {
      intent: "problem",
      patterns: [
        /deu erro/,
        /apareceu erro/,
        /nao funciona/,
        /nao esta funcionando/,
        /travou/,
        /esta travando/,
        /deu problema/,
        /nao consigo/,
        /nao estou conseguindo/,
        /bug/
      ]
    },

    // DÚVIDAS E ORIENTAÇÕES:
    // Disponíveis em todos os planos.

    {
      intent: "how_to",
      patterns: [
        /como faco/,
        /como fazer/,
        /como usar/,
        /como funciona/,
        /onde fica/,
        /onde encontro/,
        /me ensina/,
        /me explica/,
        /como cadastrar/,
        /como adicionar/,
        /como consultar/,
        /como visualizar/,
        /como acompanhar/,
        /como acessar/,
        /como editar/,
        /como alterar/,
        /quero aprender/,
        /me mostra/
      ]
    },

    // CADASTROS E ALTERAÇÕES REAIS:

    {
      intent: "create_product",
      patterns: [
        /quero cadastrar produto/,
        /quero adicionar produto/,
        /quero criar produto/,
        /cadastrar produto/,
        /adicionar produto/,
        /criar produto/,
        /incluir produto/,
        /cadastre produto/
      ]
    },

    {
      intent: "edit_product",
      patterns: [
        /editar produto/,
        /alterar produto/,
        /mudar preco/,
        /atualizar preco/,
        /modificar produto/,
        /quero editar/,
        /quero alterar/
      ]
    },

    // ANÁLISES AVANÇADAS:

    {
      intent: "analysis",
      patterns: [
        /analise/,
        /analisar/,
        /comparar resultados/,
        /comparacao mensal/,
        /melhorar minhas vendas/,
        /oportunidades/,
        /estrategia/,
        /desempenho/,
        /como melhorar meu negocio/,
        /quais produtos vendem mais/
      ]
    },

    {
      intent: "goal",
      patterns: [
        /minha meta/,
        /criar meta/,
        /definir meta/,
        /acompanhar meta/,
        /meta de vendas/
      ]
    },

    // CONSULTAS REAIS DE ESTOQUE:

    {
      intent: "stock",
      patterns: [
        /consultar estoque/,
        /ver meu estoque/,
        /quantos produtos/,
        /quantidade disponivel/,
        /estoque baixo/,
        /produtos em falta/,
        /repor produto/,
        /quanto tenho no estoque/,
        /situacao do estoque/
      ]
    },

    // CONSULTAS REAIS DE VENDAS:

    {
      intent: "sales",
      patterns: [
        /consultar vendas/,
        /quanto vendi/,
        /quanto vendeu/,
        /meu faturamento/,
        /faturamento do mes/,
        /minhas vendas/,
        /resultado financeiro/,
        /quanto faturei/,
        /lucro do mes/
      ]
    },

    {
      intent: "customer",
      patterns: [
        /cadastrar cliente/,
        /adicionar cliente/,
        /editar cliente/,
        /dados do cliente/,
        /quero cadastrar cliente/
      ]
    },

    {
      intent: "employee",
      patterns: [
        /cadastrar funcionario/,
        /adicionar funcionario/,
        /editar funcionario/,
        /novo funcionario/,
        /cadastrar colaborador/,
        /adicionar colaborador/
      ]
    },

    {
      intent: "help",
      patterns: [
        /ajuda/,
        /duvida/,
        /preciso de suporte/,
        /preciso de ajuda/
      ]
    }

  ];

  for (const rule of rules) {

    if (rule.patterns.some(pattern => pattern.test(text))) {
      return rule.intent;
    }

  }

  return "unknown";

}


/* =====================================================
   5. REGRAS DE ACESSO POR INTENÇÃO
===================================================== */

const requiredCapabilities = {

  greeting: "support",
  thanks: "support",
  goodbye: "support",
  problem: "support",
  how_to: "support",
  help: "support",
  unknown: "support",

  create_product: "basicActions",
  edit_product: "basicActions",
  customer: "basicActions",
  employee: "basicActions",

  stock: "consultations",
  sales: "consultations",

  analysis: "advancedAnalysis",
  goal: "advancedAnalysis"

};


/* =====================================================
   6. RESPOSTAS CONTEXTUAIS
===================================================== */

const responses = {

  greeting:
    "Olá! 😊 Sou o Neo Wave, assistente do Neo Flux. Como posso ajudar você hoje?",

  thanks:
    "Por nada! Estou aqui para ajudar. Pode continuar contando comigo! 💜",

  goodbye:
    "Até mais! Quando precisar de ajuda com o Neo Flux, estarei por aqui.",

  problem:
    "Vamos investigar isso juntos. Me conte em qual tela aconteceu, o que você estava tentando fazer e qual mensagem apareceu. Se puder, envie uma captura de tela.",

  create_product:
    "Posso ajudar com o cadastro desse produto. Primeiro precisamos identificar as informações necessárias, como nome, preço e os demais campos exigidos pelo seu módulo.",

  edit_product:
    "Vamos cuidar dessa alteração. Qual produto você deseja modificar e qual informação precisa ser atualizada?",

  stock:
    "Posso ajudar a consultar seu estoque. Você quer verificar quantidades, entradas, saídas ou produtos que precisam de reposição?",

  sales:
    "Vamos olhar para suas vendas. Você quer consultar o faturamento, entender os resultados ou comparar períodos?",

  customer:
    "Vamos cuidar dos clientes. Você deseja cadastrar um novo cliente ou atualizar um cadastro existente?",

  employee:
    "Vamos falar da equipe. Você quer cadastrar um funcionário ou atualizar informações de alguém já cadastrado?",

  how_to:
    "Claro! 😊 Me diga qual função você está tentando utilizar e em qual parte do Neo Flux está. Vou orientar você passo a passo.",

  analysis:
    "Vamos analisar seu negócio! Podemos estudar resultados, identificar oportunidades e encontrar pontos que merecem atenção. Qual é sua principal dúvida?",

  goal:
    "Vamos trabalhar com metas! Você quer criar uma nova meta ou acompanhar o progresso de uma meta existente?",

  help:
    "Pode me explicar o que você precisa? Vou identificar a melhor maneira de ajudar.",

  unknown:
    "Quero entender melhor o que você precisa. Pode me explicar um pouco mais? Assim consigo orientar você da melhor maneira."

};


/* =====================================================
   7. CONTEXTO DA CONVERSA
===================================================== */

function getPreviousContext(history = []) {

  const userMessages = history.filter(
    item => item.role === "user"
  );

  if (userMessages.length < 2) {
    return null;
  }

  return userMessages[userMessages.length - 2]?.content || null;

}


/* =====================================================
   8. MOTOR PRINCIPAL
===================================================== */

export function processIntelligence({

  message,
  plan = "start",
  segment = "outros",
  history = [],
  personality = "alegre"

}) {

  const intent = analyzeIntent(message);

  const capabilities = getPlanCapabilities(plan);

  const required = requiredCapabilities[intent] || "support";

  const previousContext = getPreviousContext(history);


  // VERIFICAR PERMISSÃO DO PLANO

  if (!capabilities[required]) {

    const blockedMessages = {

      consultations:
        "Essa consulta faz parte dos recursos do Neo Wave Pro. No seu plano atual, posso ajudar com orientações sobre como utilizar o sistema.",

      basicActions:
        "A execução de cadastros e alterações pelo Neo Wave está disponível a partir do plano Pro. Posso explicar como realizar essa operação manualmente.",

      advancedAnalysis:
        "Essa análise avançada é um recurso exclusivo do Neo Wave Elite. No seu plano atual, posso ajudar com orientações básicas sobre o assunto.",

      automation:
        "As automações inteligentes estão disponíveis no Neo Wave Elite."

    };

    return {

      intent,
      allowed: false,
      capability: required,
      response: blockedMessages[required] ||
        "Esse recurso não está disponível no seu plano."

    };

  }


  // RESPOSTA INICIAL

  let response = responses[intent] || responses.unknown;


  // PERSONALIDADE PROFISSIONAL

  if (personality === "profissional") {

    response = response.replace(/😊|💜/g, "");

  }


  // PERSONALIDADE DIRETA

  if (personality === "direto") {

    response = response
      .replace(/😊|💜/g, "")
      .replace(/Claro!/g, "Certo.")
      .replace(/Vamos /g, "");

  }


  // CONTEXTO DA CONVERSA

  if (intent === "unknown" && previousContext) {

    response =
      "Vamos continuar de onde paramos. " +
      "Você estava falando sobre: " +
      previousContext +
      ". Pode me dar mais detalhes?";

  }


  return {

    intent,
    allowed: true,
    capability: required,
    segment,
    response

  };

}
