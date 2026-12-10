
/* =========================================
   NEO FLUX - GATEWAY PIX
   Gerador de QR Code Pix por plano
========================================= */

import { doc, getDoc } from
    "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import QRCode from
    "https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm";


/* =========================================
   CONFIGURAÇÕES DO PIX
========================================= */

// Chave Pix do titular
const CHAVE_PIX = "+5561991614509";

const NOME_TITULAR = "Jorge Guilherme Araújo Do Valle";
const CIDADE_TITULAR = "BRASILIA";

// Identificador da cobrança
const TXID = "***";


/* =========================================
   FUNÇÕES AUXILIARES
========================================= */

function formatarCampoPix(id, valor) {
    const conteudo = String(valor);

    return id +
        String(conteudo.length).padStart(2, "0") +
        conteudo;
}


function calcularCRC16(texto) {
    let crc = 0xFFFF;

    for (let i = 0; i < texto.length; i++) {
        crc ^= texto.charCodeAt(i) << 8;

        for (let j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc <<= 1;
            }

            crc &= 0xFFFF;
        }
    }

    return crc.toString(16)
        .toUpperCase()
        .padStart(4, "0");
}


function normalizarTexto(texto) {
    return String(texto)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .trim()
        .toUpperCase();
}


/* =========================================
   MONTAR CÓDIGO PIX
========================================= */

function montarCodigoPix(valor) {

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error("Valor Pix inválido.");
    }

    const nome = normalizarTexto(NOME_TITULAR).slice(0, 25);
    const cidade = normalizarTexto(CIDADE_TITULAR).slice(0, 15);

    if (
        nome === "NOME DO TITULAR" ||
        !nome ||
        !cidade
    ) {
        throw new Error(
            "Configure o nome e a cidade do titular da chave Pix."
        );
    }

    let payload = "";

    // Formato do Pix
    payload += formatarCampoPix("00", "01");

    // Informações da conta Pix
    const dadosPix =
        formatarCampoPix("00", "br.gov.bcb.pix") +
        formatarCampoPix("01", CHAVE_PIX);

    payload += formatarCampoPix("26", dadosPix);

    // Categoria
    payload += formatarCampoPix("52", "0000");

    // Moeda brasileira
    payload += formatarCampoPix("53", "986");

    // Valor da cobrança
    payload += formatarCampoPix(
        "54",
        valor.toFixed(2)
    );

    // País
    payload += formatarCampoPix("58", "BR");

    // Titular
    payload += formatarCampoPix("59", nome);

    // Cidade
    payload += formatarCampoPix("60", cidade);

    // Identificador
    const dadosAdicionais =
        formatarCampoPix("05", TXID);

    payload += formatarCampoPix("62", dadosAdicionais);

    // CRC16
    payload += "6304";

    payload += calcularCRC16(payload);

    return payload;
}


/* =========================================
   BUSCAR PREÇO NO FIRESTORE
========================================= */

async function obterPrecoPlano(plano) {

    const firebase = window.NeoFlux?.firebase;

    if (!firebase?.db) {
        throw new Error(
            "Firebase não inicializado. Verifique o neo.js."
        );
    }

    const referencia = doc(
        firebase.db,
        "configuracoes",
        "assinaturas"
    );

    const resultado = await getDoc(referencia);

    if (!resultado.exists()) {
        throw new Error(
            "Configuração de assinaturas não encontrada."
        );
    }

    const dados = resultado.data();
    const valor = Number(dados[plano]);

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error(
            "Preço inválido para o plano selecionado."
        );
    }

    return valor;
}


/* =========================================
   GERAR QR CODE PIX
========================================= */

export async function gerarPixPlano(
    plano,
    elementoQr,
    elementoCodigo
) {

    const planosPermitidos = [
        "start",
        "pro",
        "elite"
    ];

    if (!planosPermitidos.includes(plano)) {
        throw new Error("Plano não reconhecido.");
    }

    const valor = await obterPrecoPlano(plano);

    const codigoPix = montarCodigoPix(valor);

    const imagemQr = await QRCode.toDataURL(
        codigoPix,
        {
            width: 300,
            margin: 2,
            errorCorrectionLevel: "M"
        }
    );

    if (elementoQr) {
        elementoQr.src = imagemQr;
        elementoQr.hidden = false;
    }

    if (elementoCodigo) {
        elementoCodigo.value = codigoPix;
    }

    return {
        plano,
        valor,
        codigoPix,
        imagemQr
    };
}


/* =========================================
   COPIAR PIX
========================================= */

export async function copiarCodigoPix(codigo) {

    if (!codigo) {
        throw new Error("Código Pix não encontrado.");
    }

    await navigator.clipboard.writeText(codigo);

    return true;
}
