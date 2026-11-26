const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Arbitro = sequelize.define('Arbitro', {
    id_arbitro: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    cpf: {
        type: DataTypes.STRING(14),
        allowNull: false,
        unique: true
    },
    categoria: {
        type: DataTypes.STRING(50)
    },
    nivel: {
        type: DataTypes.STRING(50)
    },
    telefone: {
        type: DataTypes.STRING(20)
    },
    status: {
        type: DataTypes.STRING(50)
    }
}, {
    tableName: 'ARBITRO',
    timestamps: false
});

module.exports = Arbitro;