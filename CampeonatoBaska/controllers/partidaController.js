const { Partida, Equipe, Evento, EstatisticaPartida, Arbitragem } = require('../models');
const adicionarCrud = require('./crudHelpers');
const { dataCurta, hora } = require('../helpers/handlebars');
const { filtrar, limparCampos, renderFormulario, mensagemErroBanco } = require('../helpers/form');

// Partidas que já têm placar para mostrar na lista
const COM_PLACAR = ['Finalizada', 'Em andamento'];

async function carregarCampos() {
    const [equipes, eventos] = await Promise.all([
        Equipe.findAll({ order: [['nome', 'ASC']], raw: true }),
        Evento.findAll({ order: [['data_inicio', 'ASC']], raw: true })
    ]);
    const opcoesEquipe = equipes.map((e) => ({ valor: e.id_equipe, rotulo: e.nome }));
    return [
        { name: 'evento_id', label: 'Evento', type: 'select', required: true, largo: true, vazio: 'Selecione o evento', opcoes: eventos.map((e) => ({ valor: e.id_evento, rotulo: e.descricao || e.tipo })) },
        { name: 'equipe_casa_id', label: 'Equipe da casa', type: 'select', required: true, vazio: 'Selecione a equipe', opcoes: opcoesEquipe },
        { name: 'equipe_visitante_id', label: 'Equipe visitante', type: 'select', required: true, vazio: 'Selecione a equipe', opcoes: opcoesEquipe },
        { name: 'data', label: 'Data', type: 'date', required: true },
        { name: 'hora', label: 'Horário', type: 'time', required: true },
        { name: 'local', label: 'Local', type: 'text', largo: true, maxlength: '150', placeholder: 'Ex.: Ginásio ETECAMP' },
        { name: 'status', label: 'Situação', type: 'select', padrao: 'Agendada', opcoes: ['Agendada', 'Em andamento', 'Finalizada', 'Cancelada'] },
        { name: 'placar_casa', label: 'Placar da casa', type: 'number', min: '0', padrao: 0 },
        { name: 'placar_visitante', label: 'Placar do visitante', type: 'number', min: '0', padrao: 0 }
    ];
}

const formulario = (definicao, extra = {}) => ({
    titulo: 'Nova partida',
    subtitulo: 'Agende um jogo entre duas equipes dentro de um evento.',
    acao: '/partidas',
    voltar: '/partidas',
    definicao,
    ...extra
});

const PartidaController = {
    index: async (req, res) => {
        const q = req.query.q || '';
        const todas = await Partida.findAll({
            include: [
                { model: Equipe, as: 'equipeCasa' },
                { model: Equipe, as: 'equipeVisitante' },
                { model: Evento, as: 'evento' }
            ],
            order: [['data', 'ASC'], ['hora', 'ASC']],
            raw: true,
            nest: true
        });

        const partidas = filtrar(todas, q, (p) =>
            [
                p.equipeCasa.nome, p.equipeVisitante.nome, p.evento.descricao, p.evento.tipo,
                p.local, p.status, p.data, dataCurta(p.data), hora(p.hora)
            ].join(' ')
        ).map((p) => ({ ...p, mostrarPlacar: COM_PLACAR.includes(p.status) }));

        res.render('partidas', { titulo: 'Partidas', partidas, q, ok: req.query.ok });
    },

    novo: async (req, res) => renderFormulario(res, formulario(await carregarCampos())),

    criar: async (req, res) => {
        const campos = await carregarCampos();
        const dados = limparCampos(req.body, campos);

        let erro = null;
        if (dados.equipe_casa_id && dados.equipe_casa_id === dados.equipe_visitante_id) {
            erro = 'A equipe da casa e a visitante precisam ser diferentes.';
        } else {
            try {
                await Partida.create(dados);
                return res.redirect('/partidas?ok=1');
            } catch (error) {
                erro = mensagemErroBanco(error);
                if (!erro) throw error;
            }
        }
        renderFormulario(res, formulario(campos, { valores: dados, erro, status: 400 }));
    }
};

adicionarCrud(PartidaController, {
    Model: Partida, carregarCampos, caminho: 'partidas', nome: 'Partida',
    validar: (d) => d.equipe_casa_id && d.equipe_visitante_id && String(d.equipe_casa_id) === String(d.equipe_visitante_id) ? 'A equipe da casa e a visitante precisam ser diferentes.' : null,
    remover: async (partida) => {
        await EstatisticaPartida.destroy({ where: { partida_id: partida.id_partida } });
        await Arbitragem.destroy({ where: { partida_id: partida.id_partida } });
        await Partida.destroy({ where: { id_partida: partida.id_partida } });
    }
});

module.exports = PartidaController;
