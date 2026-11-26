const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Partida = require('./Partida');
const Arbitro = require('./Arbitro');

const Arbitragem = sequelize.define('Arbitragem', {
    id_arbitragem: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    partida_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: Partida,
            key: 'id_partida'
        }
    },
    arbitro_principal_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Arbitro,
            key: 'id_arbitro'
        }
    },
    arbitro_auxiliar_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Arbitro,
            key: 'id_arbitro'
        }
    },
    comissario_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Arbitro,
            key: 'id_arbitro'
        }
    }
}, {
    tableName: 'ARBITRAGEM',
    timestamps: false
});

module.exports = Arbitragem;