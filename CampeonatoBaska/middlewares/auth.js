const usuarios = require('../services/usuariosMemoria');

// Atualiza o usuário da sessão usando a lista temporária da memória.
async function carregarUsuario(req, res, next) {
    try {
        const id = req.session?.usuario?.id;
        if (!id) {
            req.usuario = null;
            res.locals.usuario = null;
            return next();
        }
        const usuario = usuarios.buscarPorId(id);
        if (!usuario) {
            return req.session.destroy(() => {
                req.usuario = null;
                res.locals.usuario = null;
                next();
            });
        }
        req.usuario = usuario;
        res.locals.usuario = { id: usuario.id_usuario, nome: usuario.nome, perfil: usuario.perfil, admin: usuario.perfil === 'admin' };
        next();
    } catch (erro) { next(erro); }
}

function exigirLogin(req, res, next) {
    if (!req.usuario) return res.redirect('/login');
    next();
}

function exigirAdmin(req, res, next) {
    if (!req.usuario) return res.redirect('/login');
    if (req.usuario.perfil !== 'admin') return res.status(403).render('erro', { titulo: 'Acesso restrito', codigo: 403, mensagem: 'Acesso restrito a administradores.' });
    next();
}

module.exports = { carregarUsuario, exigirLogin, exigirAdmin };
