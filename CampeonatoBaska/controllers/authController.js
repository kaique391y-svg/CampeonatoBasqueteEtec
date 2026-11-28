const usuarios = require('../services/usuariosMemoria');

const ERRO_LOGIN = 'E-mail ou senha inválidos.';
const auth = {
    formLogin(req, res) {
        if (req.usuario) return res.redirect('/');
        res.render('auth/login', { titulo: 'Entrar', erro: req.query.erro ? ERRO_LOGIN : null });
    },
    async login(req, res) {
        const email = String(req.body.email || '').trim().toLowerCase();
        const usuario = await usuarios.autenticar(email, String(req.body.senha || ''));
        if (!usuario) return res.status(401).render('auth/login', { titulo: 'Entrar', erro: ERRO_LOGIN });
        req.session.regenerate((erro) => {
            if (erro) return res.status(500).render('erro', { titulo: 'Erro interno', codigo: 500, mensagem: 'Não foi possível iniciar a sessão.' });
            req.session.usuario = { id: usuario.id_usuario };
            res.redirect('/');
        });
    },
    formCadastro(req, res) {
        if (req.usuario) return res.redirect('/');
        res.render('auth/cadastro', { titulo: 'Criar conta' });
    },
    async cadastrar(req, res) {
        const valores = { nome: String(req.body.nome || '').trim(), email: String(req.body.email || '').trim().toLowerCase() };
        const senha = String(req.body.senha || '');
        let erro = null;
        if (!valores.nome || valores.nome.length > 100) erro = 'Informe um nome com até 100 caracteres.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email)) erro = 'Informe um e-mail válido.';
        else if (senha.length < 6) erro = 'A senha deve ter pelo menos 6 caracteres.';
        else if (senha !== req.body.confirmacao) erro = 'A confirmação de senha não confere.';
        if (erro) return res.status(400).render('auth/cadastro', { titulo: 'Criar conta', erro, valores });
        const usuario = await usuarios.cadastrar({ ...valores, senha });
        if (!usuario) return res.status(400).render('auth/cadastro', { titulo: 'Criar conta', erro: 'Este e-mail já está cadastrado.', valores });
        req.session.regenerate((falha) => {
            if (falha) return res.status(500).render('erro', { titulo: 'Erro interno', codigo: 500, mensagem: 'Não foi possível iniciar a sessão.' });
            req.session.usuario = { id: usuario.id_usuario };
            res.redirect('/');
        });
    },
    sair(req, res) { req.session.destroy(() => res.redirect('/login')); }
};
module.exports = auth;
