const { Op } = require('sequelize');
const { Partida, Equipe, Evento } = require('../models');

const HomeController = {
    index: async (req, res) => {
        // Próximas partidas (status "Agendada") com as equipes e o evento associados.
        // raw + nest devolvem objetos simples, que o Handlebars consegue ler sem problemas.
        const partidas = await Partida.findAll({
            where: { status: 'Agendada' },
            include: [
                { model: Equipe, as: 'equipeCasa' },
                { model: Equipe, as: 'equipeVisitante' },
                { model: Evento, as: 'evento' }
            ],
            order: [['data', 'ASC'], ['hora', 'ASC']],
            limit: 3, // A agenda da home mostra as 3 primeiras
            raw: true,
            nest: true
        });

        // Evento em destaque: o que está em andamento ou, na falta dele, o próximo
        const eventos = await Evento.findAll({
            where: { status: { [Op.ne]: 'Encerrado' } },
            order: [['data_inicio', 'ASC']],
            raw: true
        });
        const eventoDestaque = eventos.find((e) => e.status === 'Em andamento') || eventos[0] || null;

        res.render('home', {
            titulo: 'Início',
            destaque: partidas[0] || null, // Partida mostrada no cartão do topo
            partidas,
            eventoDestaque
        });
    }
};

module.exports = HomeController;
