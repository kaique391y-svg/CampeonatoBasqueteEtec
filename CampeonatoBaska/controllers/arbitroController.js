const { Arbitro, Arbitragem, sequelize } = require('../models');
const adicionarCrud = require('./crudHelpers');
const { filtrar, limparCampos, renderFormulario, mensagemErroBanco } = require('../helpers/form');

const CAMPOS = [
    { name: 'nome', label: 'Nome do árbitro', type: 'text', required: true, largo: true, maxlength: '100' },
    { name: 'cpf', label: 'CPF', type: 'text', required: true, maxlength: '14', placeholder: '000.000.000-00' },
    { name: 'telefone', label: 'Telefone', type: 'tel', maxlength: '20', placeholder: '(11) 90000-0000' },
    { name: 'categoria', label: 'Categoria', type: 'select', vazio: 'Selecione a categoria', opcoes: ['Basquete 5x5', 'Basquete 3x3'] },
    { name: 'nivel', label: 'Nível', type: 'select', vazio: 'Selecione o nível', opcoes: ['Nível escolar', 'Nível regional', 'Nível estadual'] },
    { name: 'status', label: 'Situação', type: 'select', padrao: 'Disponível', opcoes: ['Disponível', 'Alocado'] }
];

const formulario = (extra = {}) => ({
    titulo: 'Novo árbitro',
    subtitulo: 'Cadastre um árbitro para a equipe de arbitragem.',
    acao: '/arbitros',
    voltar: '/arbitros',
    definicao: CAMPOS,
    ...extra
});

const ArbitroController = {
    index: async (req, res) => {
        const q = req.query.q || '';
        const todos = await Arbitro.findAll({ order: [['nome', 'ASC']], raw: true });
        const arbitros = filtrar(todos, q, (a) => [a.nome, a.nivel, a.categoria, a.status].join(' '));

        res.render('arbitros', { titulo: 'Árbitros', arbitros, q, ok: req.query.ok });
    },

    novo: (req, res) => renderFormulario(res, formulario()),

    criar: async (req, res) => {
        const dados = limparCampos(req.body, CAMPOS);

        // O banco guarda o CPF com máscara (000.000.000-00)
        const digitos = String(dados.cpf || '').replace(/\D/g, '');
        if (digitos.length !== 11) {
            return renderFormulario(res, formulario({ valores: dados, erro: 'Informe um CPF com 11 dígitos.', status: 400 }));
        }
        dados.cpf = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;

        try {
            await Arbitro.create(dados);
            return res.redirect('/arbitros?ok=1');
        } catch (error) {
            const erro = mensagemErroBanco(error);
            if (!erro) throw error;
            renderFormulario(res, formulario({ valores: dados, erro, status: 400 }));
        }
    }
};

function cpfValido(dados) {
    const digitos = String(dados.cpf || '').replace(/\D/g, '');
    if (digitos.length !== 11) return 'Informe um CPF com 11 dígitos.';
    dados.cpf = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
    return null;
}
adicionarCrud(ArbitroController, {
    Model: Arbitro, campos: CAMPOS, caminho: 'arbitros', nome: 'Árbitro', validar: cpfValido,
    remover: async (arbitro) => sequelize.transaction(async (transaction) => {
        await Arbitragem.destroy({ where: { arbitro_principal_id: arbitro.id_arbitro }, transaction });
        await Arbitragem.update({ arbitro_auxiliar_id: null }, { where: { arbitro_auxiliar_id: arbitro.id_arbitro }, transaction });
        await Arbitragem.update({ comissario_id: null }, { where: { comissario_id: arbitro.id_arbitro }, transaction });
        await Arbitro.destroy({ where: { id_arbitro: arbitro.id_arbitro }, transaction });
    })
});

module.exports = ArbitroController;
