const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Atleta = require('./Atleta');
const Partida = require('./Partida');

const EstatisticaPartida = sequelize.define('EstatisticaPartida', {
    id_estatistica: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    pontos: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    rebotes: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    assistencias: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    faltas: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    minutos_jogados: {
        type: DataTypes.DECIMAL(5,2)
    },
    turnovers: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    atleta_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Atleta,
            key: 'id_atleta'
        }
    },
    partida_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Partida,
            key: 'id_partida'
        }
    }
}, {
    tableName: 'ESTATISTICA_PARTIDA',
    timestamps: false
});

module.exports = EstatisticaPartida;