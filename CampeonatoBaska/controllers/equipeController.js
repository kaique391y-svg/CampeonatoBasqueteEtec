const { Op } = require('sequelize');
const { Equipe, Partida, Atleta, EstatisticaPartida, Arbitragem, sequelize } = require('../models');
const adicionarCrud = require('./crudHelpers');
const { filtrar, limparCampos, renderFormulario, mensagemErroBanco } = require('../helpers/form');

const CAMPOS = [
    { name: 'nome', label: 'Nome da equipe', type: 'text', required: true, largo: true, maxlength: '100', placeholder: 'Ex.: Águias ETECAMP' },
    { name: 'cidade', label: 'Cidade', type: 'text', maxlength: '100', placeholder: 'Ex.: Campo Limpo Paulista' },
    { name: 'categoria', label: 'Categoria', type: 'select', vazio: 'Selecione a categoria', opcoes: ['Sub-14', 'Sub-16', 'Sub-18', 'Adulto'] },
    { name: 'ano_fundacao', label: 'Ano de fundação', type: 'number', min: '1900', max: '2100', placeholder: 'Ex.: 2018' },
    { name: 'status_inscricao', label: 'Inscrição', type: 'select', padrao: 'Pendente', opcoes: ['Inscrita', 'Pendente'] },
    { name: 'escudo', label: 'Endereço da imagem do escudo', type: 'text', largo: true, maxlength: '255', placeholder: 'Opcional. Sem imagem, o site mostra as iniciais da equipe.' }
];

const formulario = (extra = {}) => ({
    titulo: 'Nova equipe',
    subtitulo: 'Cadastre uma equipe participante e a situação da inscrição.',
    acao: '/equipes',
    voltar: '/equipes',
    definicao: CAMPOS,
    ...extra
});

const EquipeController = {
    index: async (req, res) => {
        const q = req.query.q || '';
        const todas = await Equipe.findAll({ order: [['nome', 'ASC']], raw: true });
        const equipes = filtrar(todas, q, (e) => [e.nome, e.cidade, e.categoria, e.status_inscricao].join(' '));

        res.render('equipes', { titulo: 'Equipes', equipes, q, ok: req.query.ok });
    },

    novo: (req, res) => renderFormulario(res, formulario()),

    criar: async (req, res) => {
        const dados = limparCampos(req.body, CAMPOS);
        try {
            await Equipe.create(dados);
            return res.redirect('/equipes?ok=1');
        } catch (error) {
            const erro = mensagemErroBanco(error);
            if (!erro) throw error;
            renderFormulario(res, formulario({ valores: dados, erro, status: 400 }));
        }
    }
};

adicionarCrud(EquipeController, {
    Model: Equipe, campos: CAMPOS, caminho: 'equipes', nome: 'Equipe',
    remover: async (equipe) => sequelize.transaction(async (transaction) => {
        const partidas = await Partida.findAll({ where: { [Op.or]: [{ equipe_casa_id: equipe.id_equipe }, { equipe_visitante_id: equipe.id_equipe }] }, attributes: ['id_partida'], raw: true, transaction });
        const ids = partidas.map((p) => p.id_partida);
        if (ids.length) {
            await EstatisticaPartida.destroy({ where: { partida_id: ids }, transaction });
            await Arbitragem.destroy({ where: { partida_id: ids }, transaction });
            await Partida.destroy({ where: { id_partida: ids }, transaction });
        }
        await Atleta.update({ equipe_id: null }, { where: { equipe_id: equipe.id_equipe }, transaction });
        await Equipe.destroy({ where: { id_equipe: equipe.id_equipe }, transaction });
    })
});

module.exports = EquipeController;
