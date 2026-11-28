const { Partida, Equipe, Atleta, EstatisticaPartida } = require('../models');
const { mensagemErroBanco } = require('../helpers/form');

async function validarAtletaNaPartida(partidaId, atletaId) {
    const partida = await Partida.findByPk(partidaId);
    const atleta = await Atleta.findByPk(atletaId);
    return partida && atleta && [partida.equipe_casa_id, partida.equipe_visitante_id].map(Number).includes(Number(atleta.equipe_id));
}

const EstatisticaController = {
    index: async (req, res) => {
        const partidas = await Partida.findAll({
            include: [
                { model: Equipe, as: 'equipeCasa' },
                { model: Equipe, as: 'equipeVisitante' }
            ],
            order: [['data', 'DESC'], ['hora', 'DESC']],
            raw: true,
            nest: true
        });

        // Partida escolhida: a pedida na URL ou a última finalizada
        const idPedido = Number(req.query.partida);
        const partida =
            partidas.find((p) => p.id_partida === idPedido) ||
            partidas.find((p) => p.status === 'Finalizada') ||
            partidas[0] ||
            null;

        let estatisticas = [];
        if (partida) {
            estatisticas = await EstatisticaPartida.findAll({
                where: { partida_id: partida.id_partida },
                include: [{ model: Atleta, as: 'atleta', include: [{ model: Equipe, as: 'equipe' }] }],
                order: [['pontos', 'DESC']],
                raw: true,
                nest: true
            });
        }

        const atletas = partida ? await Atleta.findAll({ where: { equipe_id: [partida.equipe_casa_id, partida.equipe_visitante_id] }, order: [['nome', 'ASC']], raw: true }) : [];
        res.render('estatisticas', {
            titulo: 'Estatísticas',
            partida,
            partidas: partidas.map((p) => ({ ...p, selecionada: Boolean(partida) && p.id_partida === partida.id_partida })),
            mostrarPlacar: Boolean(partida) && ['Finalizada', 'Em andamento'].includes(partida.status),
            estatisticas,
            atletas,
            ok: req.query.ok,
            erro: req.query.erro
        });
    },
    async criar(req, res) {
        const d = { partida_id: Number(req.body.partida_id), atleta_id: Number(req.body.atleta_id), pontos: Number(req.body.pontos || 0), rebotes: Number(req.body.rebotes || 0), assistencias: Number(req.body.assistencias || 0), faltas: Number(req.body.faltas || 0), minutos_jogados: req.body.minutos_jogados || null, turnovers: Number(req.body.turnovers || 0) };
        if (!await validarAtletaNaPartida(d.partida_id, d.atleta_id)) return res.status(400).redirect(`/estatisticas?partida=${d.partida_id}&erro=atleta`);
        try { await EstatisticaPartida.create(d); res.redirect(`/estatisticas?partida=${d.partida_id}&ok=1`); }
        catch (e) { if (e.name === 'SequelizeUniqueConstraintError') return res.redirect(`/estatisticas?partida=${d.partida_id}&erro=duplicada`); const msg = mensagemErroBanco(e); if (!msg) throw e; res.redirect(`/estatisticas?partida=${d.partida_id}&erro=validacao`); }
    },
    async atualizar(req, res) {
        const registro = await EstatisticaPartida.findByPk(req.params.id);
        if (!registro) return res.status(404).render('erro', { titulo: 'Estatística não encontrada', codigo: 404, mensagem: 'O registro solicitado não existe.' });
        const d = { partida_id: Number(req.body.partida_id || registro.partida_id), atleta_id: Number(req.body.atleta_id || registro.atleta_id), pontos: Number(req.body.pontos || 0), rebotes: Number(req.body.rebotes || 0), assistencias: Number(req.body.assistencias || 0), faltas: Number(req.body.faltas || 0), minutos_jogados: req.body.minutos_jogados || null, turnovers: Number(req.body.turnovers || 0) };
        if (!await validarAtletaNaPartida(d.partida_id, d.atleta_id)) return res.status(400).redirect(`/estatisticas?partida=${registro.partida_id}&erro=atleta`);
        try { await EstatisticaPartida.update(d, { where: { id_estatistica: registro.id_estatistica } }); res.redirect(`/estatisticas?partida=${d.partida_id}&ok=atualizado`); }
        catch (e) { if (e.name === 'SequelizeUniqueConstraintError') return res.redirect(`/estatisticas?partida=${d.partida_id}&erro=duplicada`); throw e; }
    },
    async excluir(req, res) {
        const registro = await EstatisticaPartida.findByPk(req.params.id);
        if (!registro) return res.status(404).render('erro', { titulo: 'Estatística não encontrada', codigo: 404, mensagem: 'O registro solicitado não existe.' });
        const partidaId = registro.partida_id;
        await EstatisticaPartida.destroy({ where: { id_estatistica: registro.id_estatistica } });
        res.redirect(`/estatisticas?partida=${partidaId}&ok=excluido`);
    }
};

module.exports = EstatisticaController;
