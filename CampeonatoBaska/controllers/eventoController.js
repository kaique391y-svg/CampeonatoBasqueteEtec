const { Op } = require('sequelize');
const { Evento, Equipe, Partida, EstatisticaPartida, Arbitragem, sequelize } = require('../models');
const adicionarCrud = require('./crudHelpers');
const { dataCurta, periodo } = require('../helpers/handlebars');
const { filtrar, limparCampos, renderFormulario, mensagemErroBanco } = require('../helpers/form');

// Campos do formulário "Novo evento"
const CAMPOS = [
    { name: 'descricao', label: 'Nome do evento', type: 'text', required: true, largo: true, maxlength: '255', placeholder: 'Ex.: Taça ETECAMP 2026' },
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, vazio: 'Selecione o tipo', opcoes: ['Campeonato', 'Torneio', 'Circuito', 'Amistoso'] },
    { name: 'status', label: 'Situação', type: 'select', padrao: 'Planejado', opcoes: ['Planejado', 'Inscrições', 'Em andamento', 'Encerrado'] },
    { name: 'data_inicio', label: 'Data de início', type: 'date', required: true },
    { name: 'data_fim', label: 'Data de término', type: 'date', required: true },
    { name: 'local', label: 'Local', type: 'text', largo: true, maxlength: '150', placeholder: 'Ex.: Ginásio ETECAMP · Campo Limpo Paulista' }
];

const formulario = (extra = {}) => ({
    titulo: 'Novo evento',
    subtitulo: 'Cadastre uma competição no calendário do campeonato.',
    acao: '/eventos',
    voltar: '/eventos',
    definicao: CAMPOS,
    ...extra
});

const EventoController = {
    index: async (req, res) => {
        const q = req.query.q || '';
        const [todos, eventosAtivos, equipesInscritas, partidasAgendadas] = await Promise.all([
            Evento.findAll({ order: [['data_inicio', 'ASC']], raw: true }),
            Evento.count({ where: { status: { [Op.ne]: 'Encerrado' } } }),
            Equipe.count({ where: { status_inscricao: 'Inscrita' } }),
            Partida.count({ where: { status: 'Agendada' } })
        ]);

        const eventos = filtrar(todos, q, (e) =>
            [e.descricao, e.tipo, e.local, e.status, dataCurta(e.data_inicio), periodo(e.data_inicio, e.data_fim)].join(' ')
        );

        res.render('eventos', {
            titulo: 'Eventos',
            eventos,
            q,
            ok: req.query.ok,
            totais: { eventosAtivos, equipesInscritas, partidasAgendadas }
        });
    },

    novo: (req, res) => renderFormulario(res, formulario()),

    criar: async (req, res) => {
        const dados = limparCampos(req.body, CAMPOS);

        let erro = null;
        if (dados.data_inicio && dados.data_fim && dados.data_fim < dados.data_inicio) {
            erro = 'A data de término não pode ser anterior à data de início.';
        } else {
            try {
                await Evento.create(dados);
                return res.redirect('/eventos?ok=1');
            } catch (error) {
                erro = mensagemErroBanco(error);
                if (!erro) throw error;
            }
        }
        renderFormulario(res, formulario({ valores: dados, erro, status: 400 }));
    }
};

adicionarCrud(EventoController, {
    Model: Evento, campos: CAMPOS, caminho: 'eventos', nome: 'Evento', validar: (d) => d.data_inicio && d.data_fim && d.data_fim < d.data_inicio ? 'A data de término não pode ser anterior à data de início.' : null,
    remover: async (evento) => sequelize.transaction(async (transaction) => {
        const partidas = await Partida.findAll({ where: { evento_id: evento.id_evento }, attributes: ['id_partida'], raw: true, transaction });
        const ids = partidas.map((p) => p.id_partida);
        if (ids.length) {
            await EstatisticaPartida.destroy({ where: { partida_id: ids }, transaction });
            await Arbitragem.destroy({ where: { partida_id: ids }, transaction });
        }
        await Partida.destroy({ where: { evento_id: evento.id_evento }, transaction });
        await Evento.destroy({ where: { id_evento: evento.id_evento }, transaction });
    })
});

module.exports = EventoController;
