const { Sequelize } = require('sequelize');

// Os valores abaixo podem ser trocados por variáveis de ambiente (DB_NAME, DB_USER, DB_PASS, DB_HOST, DB_PORT).
// Sem variáveis, usa o padrão do MySQL local (root, sem senha).
const sequelize = new Sequelize(
    process.env.DB_NAME || 'campeonato_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        port: Number(process.env.DB_PORT) || 3306,
        logging: false // Desativa os logs SQL excessivos no terminal
    }
);

module.exports = sequelize;
