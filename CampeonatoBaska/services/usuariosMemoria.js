const bcrypt = require('bcryptjs');

// Contas de demonstração. Só existem enquanto este processo Node estiver ligado.
const usuarios = new Map();
let proximoId = 1;

function criarContaEmMemoria({ nome, email, senha, perfil }) {
    const usuario = {
        id_usuario: proximoId++,
        nome,
        email,
        senha: bcrypt.hashSync(senha, 10),
        perfil,
        criado_em: new Date()
    };
    usuarios.set(usuario.id_usuario, usuario);
    return usuario;
}

criarContaEmMemoria({ nome: 'Administrador', email: 'admin@etecamp.com', senha: 'admin123', perfil: 'admin' });
criarContaEmMemoria({ nome: 'Usuário de teste', email: 'usuario@etecamp.com', senha: '123456', perfil: 'usuario' });

function seguro(usuario) {
    if (!usuario) return null;
    const { senha, ...dados } = usuario;
    return dados;
}

module.exports = {
    buscarPorId(id) { return seguro(usuarios.get(Number(id))); },
    async autenticar(email, senha) {
        const usuario = [...usuarios.values()].find((u) => u.email === email);
        if (!usuario || !await bcrypt.compare(senha, usuario.senha)) return null;
        return seguro(usuario);
    },
    async cadastrar({ nome, email, senha }) {
        if ([...usuarios.values()].some((u) => u.email === email)) return null;
        const hash = await bcrypt.hash(senha, 10);
        // Confere novamente depois do hash para evitar e-mails duplicados em cadastros simultâneos.
        if ([...usuarios.values()].some((u) => u.email === email)) return null;
        const usuario = { id_usuario: proximoId++, nome, email, senha: hash, perfil: 'usuario', criado_em: new Date() };
        usuarios.set(usuario.id_usuario, usuario);
        return seguro(usuario);
    },
    listar() { return [...usuarios.values()].map(seguro).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); },
    contar() { return usuarios.size; },
    alternarPerfil(id, usuarioAtualId) {
        const usuario = usuarios.get(Number(id));
        if (!usuario) return 'nao_encontrado';
        if (usuario.id_usuario === Number(usuarioAtualId)) return 'proprio';
        if (usuario.perfil === 'admin') {
            const admins = [...usuarios.values()].filter((u) => u.perfil === 'admin').length;
            if (admins <= 1) return 'ultimo';
            usuario.perfil = 'usuario';
        } else usuario.perfil = 'admin';
        return 'ok';
    },
    excluir(id, usuarioAtualId) {
        const usuario = usuarios.get(Number(id));
        if (!usuario) return 'nao_encontrado';
        if (usuario.id_usuario === Number(usuarioAtualId)) return 'proprio';
        if (usuario.perfil === 'admin' && [...usuarios.values()].filter((u) => u.perfil === 'admin').length <= 1) return 'ultimo';
        usuarios.delete(usuario.id_usuario);
        return 'ok';
    }
};
