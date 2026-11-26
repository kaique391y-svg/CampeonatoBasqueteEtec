const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Importa a ligação à base de dados
const Equipe = require('./Equipe'); // Importa o Model Equipe para fazer a ligação

const Atleta = sequelize.define('Atleta', {
    id_atleta: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    data_nascimento: {
        type: DataTypes.DATEONLY
    },
    nacionalidade: {
        type: DataTypes.STRING(50)
    },
    posicao: {
        type: DataTypes.STRING(50)
    },
    numero_camisa: {
        type: DataTypes.INTEGER
    },
    altura: {
        type: DataTypes.DECIMAL(5,2)
    },
    peso: {
        type: DataTypes.DECIMAL(5,2)
    },
    equipe_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Equipe,
            key: 'id_equipe'
        }
    },
    status_inscricao: {
        type: DataTypes.STRING(50)
    }
}, {
    tableName: 'ATLETA',
    timestamps: false
});

module.exports = Atleta;