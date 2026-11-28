const { Atleta, Equipe, EstatisticaPartida } = require('../models');
const adicionarCrud = require('./crudHelpers');
const { filtrar, limparCampos, renderFormulario, mensagemErroBanco } = require('../helpers/form');

// As opções de equipe vêm do banco, por isso os campos são montados numa função
async function carregarCampos() {
    const equipes = await Equipe.findAll({ order: [['nome', 'ASC']], raw: true });
    return [
        { name: 'nome', label: 'Nome do atleta', type: 'text', required: true, largo: true, maxlength: '100' },
        { name: 'equipe_id', label: 'Equipe', type: 'select', vazio: 'Sem equipe', opcoes: equipes.map((e) => ({ valor: e.id_equipe, rotulo: e.nome })) },
        { name: 'posicao', label: 'Posição', type: 'select', vazio: 'Selecione a posição', opcoes: ['Armador', 'Ala-armadora', 'Ala', 'Ala-pivô', 'Pivô'] },
        { name: 'numero_camisa', label: 'Número da camisa', type: 'number', min: '0', max: '99' },
        { name: 'data_nascimento', label: 'Data de nascimento', type: 'date' },
        { name: 'nacionalidade', label: 'Nacionalidade', type: 'text', padrao: 'Brasileira', maxlength: '50' },
        { name: 'altura', label: 'Altura (m)', type: 'number', min: '1', max: '2.5', step: '0.01', placeholder: 'Ex.: 1.82' },
        { name: 'peso', label: 'Peso (kg)', type: 'number', min: '30', max: '200', step: '0.1', placeholder: 'Ex.: 74.5' },
        { name: 'status_inscricao', label: 'Inscrição', type: 'select', padrao: 'Pendente', opcoes: ['Ativo', 'Pendente'] }
    ];
}

const formulario = (definicao, extra = {}) => ({
    titulo: 'Novo atleta',
    subtitulo: 'Cadastre um atleta e vincule-o a uma equipe.',
    acao: '/atletas',
    voltar: '/atletas',
    definicao,
    ...extra
});

const AtletaController = {
    index: async (req, res) => {
        const q = req.query.q || '';
        const todos = await Atleta.findAll({
            include: [{ model: Equipe, as: 'equipe' }],
            order: [['nome', 'ASC']],
            raw: true,
            nest: true
        });
        const atletas = filtrar(todos, q, (a) =>
            [a.nome, a.equipe && a.equipe.nome, a.posicao, a.status_inscricao, a.numero_camisa].join(' ')
        );

        res.render('atletas', { titulo: 'Atletas', atletas, q, ok: req.query.ok });
    },

    novo: async (req, res) => renderFormulario(res, formulario(await carregarCampos())),

    criar: async (req, res) => {
        const campos = await carregarCampos();
        const dados = limparCampos(req.body, campos);
        try {
            await Atleta.create(dados);
            return res.redirect('/atletas?ok=1');
        } catch (error) {
            const erro = mensagemErroBanco(error);
            if (!erro) throw error;
            renderFormulario(res, formulario(campos, { valores: dados, erro, status: 400 }));
        }
    }
};

adicionarCrud(AtletaController, {
    Model: Atleta, carregarCampos, caminho: 'atletas', nome: 'Atleta',
    remover: async (atleta) => {
        await EstatisticaPartida.destroy({ where: { atleta_id: atleta.id_atleta } });
        await Atleta.destroy({ where: { id_atleta: atleta.id_atleta } });
    }
});

module.exports = AtletaController;
