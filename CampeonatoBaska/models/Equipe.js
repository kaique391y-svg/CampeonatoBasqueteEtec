const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Equipe = sequelize.define('Equipe', {
    id_equipe: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    cidade: {
        type: DataTypes.STRING(100)
    },
    categoria: {
        type: DataTypes.STRING(50)
    },
    ano_fundacao: {
        type: DataTypes.INTEGER
    },
    escudo: {
        type: DataTypes.STRING(255)
    },
    status_inscricao: {
        type: DataTypes.STRING(50)
    }
}, {
    tableName: 'EQUIPE',
    timestamps: false
});

module.exports = Equipe;