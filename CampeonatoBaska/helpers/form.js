// Funções de apoio para listagens (busca) e formulários de "Novo registro".

// Remove acentos e deixa em minúsculas, para a busca ignorar "Águias" x "aguias"
function normalizar(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

// Filtra uma lista pelo termo digitado na busca. "extrair" devolve o texto onde procurar.
function filtrar(lista, termo, extrair) {
    const t = normalizar(termo);
    if (!t) return lista;
    return lista.filter((item) => normalizar(extrair(item)).includes(t));
}

// Pega do req.body só os campos definidos: texto vazio vira o valor padrão (ou null)
function limparCampos(body, definicao) {
    const dados = {};
    for (const campo of definicao) {
        let valor = body ? body[campo.name] : undefined;
        if (typeof valor === 'string') valor = valor.trim();
        const vazio = valor === undefined || valor === '';
        dados[campo.name] = vazio ? (campo.padrao ?? null) : valor;
    }
    return dados;
}

// Prepara os campos para a view "formulario" (valor atual + opções marcadas)
function montarCampos(definicao, valores = {}) {
    return definicao.map((campo) => {
        const valor = valores[campo.name] ?? campo.padrao ?? '';
        const montado = { ...campo, valor, ehSelect: campo.type === 'select' };
        if (montado.ehSelect) {
            const opcoes = (campo.opcoes || []).map((o) => (typeof o === 'object' ? o : { valor: o, rotulo: o }));
            if (campo.vazio) opcoes.unshift({ valor: '', rotulo: campo.vazio });
            montado.opcoes = opcoes.map((o) => ({ ...o, selecionado: String(o.valor) === String(valor) }));
        }
        return montado;
    });
}

function renderFormulario(res, { titulo, subtitulo, acao, voltar, definicao, valores, erro, status = 200, submitLabel = 'Salvar registro' }) {
    res.status(status).render('formulario', {
        titulo,
        subtitulo,
        acao,
        voltar,
        submitLabel,
        erro,
        campos: montarCampos(definicao, valores)
    });
}

// Erros do banco que podem ser mostrados ao usuário. Devolve null para qualquer outro erro.
function mensagemErroBanco(error) {
    switch (error && error.name) {
        case 'SequelizeValidationError':
            return 'Preencha todos os campos obrigatórios.';
        case 'SequelizeUniqueConstraintError':
            return 'Já existe um registro com esses dados (por exemplo, CPF ou número de camisa repetido na mesma equipe).';
        case 'SequelizeForeignKeyConstraintError':
            return 'Um dos itens selecionados não existe mais. Atualize a página e tente de novo.';
        case 'SequelizeDatabaseError':
            return 'O banco não aceitou algum dos valores informados. Confira os campos e tente de novo.';
        default:
            return null;
    }
}

module.exports = { normalizar, filtrar, limparCampos, montarCampos, renderFormulario, mensagemErroBanco };
