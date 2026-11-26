// Funções auxiliares registradas no Handlebars (usadas nas views).
// Algumas também são usadas nos controllers, por isso ficam exportadas num objeto simples.

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const MESES_EXTENSO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const PALAVRAS_IGNORADAS = ['da', 'de', 'do', 'das', 'dos', 'e'];

const pad = (n) => String(n).padStart(2, '0');

// Aceita 'YYYY-MM-DD' (DATEONLY) ou Date e devolve { ano, mes, dia }
function partes(valor) {
    if (!valor) return null;
    if (valor instanceof Date) {
        return { ano: valor.getFullYear(), mes: valor.getMonth(), dia: valor.getDate() };
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(valor));
    if (!m) return null;
    return { ano: Number(m[1]), mes: Number(m[2]) - 1, dia: Number(m[3]) };
}

// O Handlebars sempre passa um objeto "options" como último argumento
const ehOptions = (x) => x && typeof x === 'object' && x.hash !== undefined;

const helpers = {
    eq: (a, b) => a === b,

    // 8 -> "08"
    pad2: (n) => (n === null || n === undefined ? '—' : pad(n)),

    // "2026-11-03" -> "03 NOV"
    dataCurta(valor) {
        const p = partes(valor);
        return p ? `${pad(p.dia)} ${MESES[p.mes]}` : '—';
    },

    // "2026-11-07" -> "07 NOV 2026"
    dataCompleta(valor) {
        const p = partes(valor);
        return p ? `${pad(p.dia)} ${MESES[p.mes]} ${p.ano}` : '—';
    },

    ano(valor) {
        const p = partes(valor);
        return p ? p.ano : '';
    },

    // "14:30:00" -> "14:30"
    hora: (valor) => (typeof valor === 'string' ? valor.slice(0, 5) : ''),

    // Período curto: "03–14 NOV 2026", "05 DEZ 2026" ou "28 NOV – 05 DEZ 2026"
    periodo(inicio, fim) {
        const a = partes(inicio);
        const b = ehOptions(fim) ? null : partes(fim);
        if (!a) return '—';
        if (!b || (a.ano === b.ano && a.mes === b.mes && a.dia === b.dia)) {
            return `${pad(a.dia)} ${MESES[a.mes]} ${a.ano}`;
        }
        if (a.ano === b.ano && a.mes === b.mes) {
            return `${pad(a.dia)}–${pad(b.dia)} ${MESES[a.mes]} ${a.ano}`;
        }
        if (a.ano === b.ano) {
            return `${pad(a.dia)} ${MESES[a.mes]} – ${pad(b.dia)} ${MESES[b.mes]} ${a.ano}`;
        }
        return `${pad(a.dia)} ${MESES[a.mes]} ${a.ano} – ${pad(b.dia)} ${MESES[b.mes]} ${b.ano}`;
    },

    // Período por extenso: "03 a 14 de novembro"
    periodoExtenso(inicio, fim) {
        const a = partes(inicio);
        const b = ehOptions(fim) ? null : partes(fim);
        if (!a) return '—';
        if (!b || (a.mes === b.mes && a.dia === b.dia && a.ano === b.ano)) {
            return `${pad(a.dia)} de ${MESES_EXTENSO[a.mes]}`;
        }
        if (a.mes === b.mes && a.ano === b.ano) {
            return `${pad(a.dia)} a ${pad(b.dia)} de ${MESES_EXTENSO[a.mes]}`;
        }
        return `${pad(a.dia)} de ${MESES_EXTENSO[a.mes]} a ${pad(b.dia)} de ${MESES_EXTENSO[b.mes]}`;
    },

    // "Águias ETECAMP" -> "ÁE" | "Panteras" -> "PA" | "Lobos da Serra" -> "LS"
    iniciais(nome) {
        const palavras = String(typeof nome === 'string' ? nome : '')
            .split(/\s+/)
            .filter((p) => p && !PALAVRAS_IGNORADAS.includes(p.toLowerCase()));
        if (palavras.length === 0) return '?';
        const texto = palavras.length === 1 ? palavras[0].slice(0, 2) : palavras[0][0] + palavras[1][0];
        return texto.toUpperCase();
    },

    // "Em andamento" -> "em-andamento" (usado nas classes CSS dos selos de status)
    slug(texto) {
        return String(typeof texto === 'string' ? texto : '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    },

    // DECIMAL vem do MySQL como texto ("28.00") -> "28"
    decimal(valor) {
        if (valor === null || valor === undefined || valor === '') return '—';
        const n = Number(valor);
        return Number.isNaN(n) ? '—' : String(n);
    },

    // 8 -> "Nº 08"
    camisa: (n) => (n === null || n === undefined ? '—' : `Nº ${pad(n)}`)
};

module.exports = helpers;
