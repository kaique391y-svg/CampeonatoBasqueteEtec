// Marca o item ativo do menu conforme a URL (res.locals.nav.<item> fica true)
const MAPA = {
    '': 'inicio',
    eventos: 'eventos',
    equipes: 'equipes',
    partidas: 'partidas',
    atletas: 'atletas',
    arbitros: 'arbitros',
    arbitragem: 'arbitragem',
    estatisticas: 'estatisticas',
    admin: 'admin'
};

module.exports = function navegacao(req, res, next) {
    const segmento = req.path.split('/')[1] || '';
    const item = MAPA[segmento];
    res.locals.nav = item ? { [item]: true } : {};
    next();
};
