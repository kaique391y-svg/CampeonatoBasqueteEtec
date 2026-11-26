const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Importa a ligação à base de dados
const Equipe = require('./Equipe'); // Importa o Model Equipe
const Evento = require('./Evento'); // Importa o Model Evento

const Partida = sequelize.define('Partida', {
    id_partida: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    data: {
        type: DataTypes.DATEONLY, // Guarda apenas a data (sem horas)
        allowNull: false
    },
    hora: {
        type: DataTypes.TIME, // Guarda apenas a hora do jogo
        allowNull: false
    },
    local: {
        type: DataTypes.STRING(150)
    },
    equipe_casa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Equipe,
            key: 'id_equipe'
        }
    },
    equipe_visitante_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Equipe,
            key: 'id_equipe'
        }
    },
    placar_casa: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    placar_visitante: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    evento_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Evento,
            key: 'id_evento'
        }
    },
    status: {
        type: DataTypes.STRING(50) // Ex: Agendado, Realizado, Cancelado
    }
}, {
    tableName: 'PARTIDA', // Nome exato da tabela no script SQL
    timestamps: false     // Desativa os campos automáticos de data do Sequelize
});

module.exports = Partida;