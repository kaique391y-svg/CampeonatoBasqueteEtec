// Importa a ligação à base de dados e todos os models criados
const sequelize = require('../config/database');
const Evento = require('./Evento');
const Equipe = require('./Equipe');
const Atleta = require('./Atleta');
const Arbitro = require('./Arbitro');
const Partida = require('./Partida');
const EstatisticaPartida = require('./EstatisticaPartida');
const Arbitragem = require('./Arbitragem');

// ==========================================
// DEFINIÇÃO DOS RELACIONAMENTOS (ASSOCIAÇÕES)
// ==========================================

// 1. Equipe 1 - N Atleta
Equipe.hasMany(Atleta, { foreignKey: 'equipe_id', as: 'atletas' });
Atleta.belongsTo(Equipe, { foreignKey: 'equipe_id', as: 'equipe' });

// 2. Evento 1 - N Partida
Evento.hasMany(Partida, { foreignKey: 'evento_id', as: 'partidas' });
Partida.belongsTo(Evento, { foreignKey: 'evento_id', as: 'evento' });

// 3. Equipe 1 - N Partida (Equipa da Casa e Equipa Visitante)
Equipe.hasMany(Partida, { foreignKey: 'equipe_casa_id', as: 'jogosCasa' });
Partida.belongsTo(Equipe, { foreignKey: 'equipe_casa_id', as: 'equipeCasa' });

Equipe.hasMany(Partida, { foreignKey: 'equipe_visitante_id', as: 'jogosVisitante' });
Partida.belongsTo(Equipe, { foreignKey: 'equipe_visitante_id', as: 'equipeVisitante' });

// 4. Atleta 1 - N Estatistica_Partida
Atleta.hasMany(EstatisticaPartida, { foreignKey: 'atleta_id', as: 'estatisticas' });
EstatisticaPartida.belongsTo(Atleta, { foreignKey: 'atleta_id', as: 'atleta' });

// 5. Partida 1 - N Estatistica_Partida
Partida.hasMany(EstatisticaPartida, { foreignKey: 'partida_id', as: 'estatisticas' });
EstatisticaPartida.belongsTo(Partida, { foreignKey: 'partida_id', as: 'partida' });

// 6. Partida 1 - 1 Arbitragem
Partida.hasOne(Arbitragem, { foreignKey: 'partida_id', as: 'arbitragem' });
Arbitragem.belongsTo(Partida, { foreignKey: 'partida_id', as: 'partida' });

// 7. Árbitro 1 - N Arbitragem (como Árbitro Principal, Auxiliar ou Comissário)
Arbitro.hasMany(Arbitragem, { foreignKey: 'arbitro_principal_id', as: 'arbitragensPrincipal' });
Arbitragem.belongsTo(Arbitro, { foreignKey: 'arbitro_principal_id', as: 'arbitroPrincipal' });

Arbitro.hasMany(Arbitragem, { foreignKey: 'arbitro_auxiliar_id', as: 'arbitragensAuxiliar' });
Arbitragem.belongsTo(Arbitro, { foreignKey: 'arbitro_auxiliar_id', as: 'arbitroAuxiliar' });

Arbitro.hasMany(Arbitragem, { foreignKey: 'comissario_id', as: 'arbitragensComissario' });
Arbitragem.belongsTo(Arbitro, { foreignKey: 'comissario_id', as: 'comissario' });

// Exporta a ligação e todos os models configurados para serem usados no resto do projeto
module.exports = {
    sequelize,
    Evento,
    Equipe,
    Atleta,
    Arbitro,
    Partida,
    EstatisticaPartida,
    Arbitragem
};
