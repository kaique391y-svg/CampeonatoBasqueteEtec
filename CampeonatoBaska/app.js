const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const { sequelize } = require('./models'); // Importa a conexão e os models da pasta models/index.js
const helpers = require('./helpers/handlebars');
const navegacao = require('./middlewares/navegacao');
const session = require('express-session');
const { carregarUsuario, exigirLogin } = require('./middlewares/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do motor de templates Handlebars (layouts em views/layouts, partials em views/partials)
app.engine('handlebars', engine({ helpers }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Disponível em todas as views
app.locals.temporada = '2026';

// Ficheiros estáticos (CSS, imagens, etc.)
app.use(express.static(path.join(__dirname, 'public')));

// Middleware para ler dados de formulários
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || 'troque-esta-frase-secreta',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 2 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' }
}));
app.use(carregarUsuario);

// Marca o item ativo do menu
app.use(navegacao);

// ==========================================
// ROTAS
// ==========================================
app.use('/', require('./routes/homeRoutes'));
app.use('/', require('./routes/authRoutes'));
app.use('/admin', exigirLogin, require('./routes/adminRoutes'));
app.use('/eventos', exigirLogin, require('./routes/eventoRoutes'));
app.use('/equipes', exigirLogin, require('./routes/equipeRoutes'));
app.use('/partidas', exigirLogin, require('./routes/partidaRoutes'));
app.use('/atletas', exigirLogin, require('./routes/atletaRoutes'));
app.use('/arbitros', exigirLogin, require('./routes/arbitroRoutes'));
app.use('/arbitragem', exigirLogin, require('./routes/arbitragemRoutes'));
app.use('/estatisticas', exigirLogin, require('./routes/estatisticaRoutes'));

// Página não encontrada
app.use((req, res) => {
    res.status(404).render('erro', {
        titulo: 'Página não encontrada',
        codigo: 404,
        mensagem: 'O endereço que você abriu não existe neste site.'
    });
});

// Erros inesperados (no Express 5, erros em funções async chegam aqui automaticamente)
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).render('erro', {
        titulo: 'Erro interno',
        codigo: 500,
        mensagem: 'Algo deu errado no servidor. Tente novamente em instantes.'
    });
});

// ==========================================
// LIGAÇÃO À BASE DE DADOS E ARRANQUE DO SERVIDOR
// ==========================================
sequelize.authenticate()
    .then(() => {
        console.log('✅ Ligação à base de dados estabelecida com sucesso!');
        // Inicia o servidor apenas após confirmar a ligação
        app.listen(PORT, () => {
            console.log(`🚀 Servidor a correr em: http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Erro ao ligar à base de dados:', err);
        process.exit(1);
    });
