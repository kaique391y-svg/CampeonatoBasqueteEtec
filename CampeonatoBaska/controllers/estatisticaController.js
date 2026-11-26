const { Partida, Equipe, Atleta, EstatisticaPartida } = require('../models');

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

        res.render('estatisticas', {
            titulo: 'Estatísticas',
            partida,
            partidas: partidas.map((p) => ({ ...p, selecionada: Boolean(partida) && p.id_partida === partida.id_partida })),
            mostrarPlacar: Boolean(partida) && ['Finalizada', 'Em andamento'].includes(partida.status),
            estatisticas
        });
    }
};

module.exports = EstatisticaController;
