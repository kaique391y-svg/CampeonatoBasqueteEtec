const { Op } = require('sequelize');
const { sequelize, Evento, Equipe, Atleta, Partida, Arbitro, EstatisticaPartida, Arbitragem } = require('../models');
const usuarios = require('../services/usuariosMemoria');

const admin = {
    async index(req, res) {
        const [eventos, equipes, atletas, partidas, arbitros] = await Promise.all([Evento.count(), Equipe.count(), Atleta.count(), Partida.count(), Arbitro.count()]);
        res.render('admin/index', { titulo: 'Administração', totais: { eventos, equipes, atletas, partidas, arbitros, usuarios: usuarios.contar() } });
    },
    async usuarios(req, res) {
        const lista = usuarios.listar();
        res.render('admin/usuarios', { titulo: 'Usuários', usuarios: lista, atual: req.usuario.id_usuario, ok: req.query.ok, erro: req.query.erro });
    },
    async perfil(req, res) {
        const id = Number(req.params.id);
        if (id === req.usuario.id_usuario) return res.redirect('/admin/usuarios?erro=proprio');
        const resultado = usuarios.alternarPerfil(id, req.usuario.id_usuario);
        if (resultado === 'nao_encontrado') return res.status(404).render('erro', { titulo: 'Usuário não encontrado', codigo: 404, mensagem: 'O usuário não existe.' });
        if (resultado === 'proprio') return res.redirect('/admin/usuarios?erro=proprio');
        if (resultado === 'ultimo') return res.redirect('/admin/usuarios?erro=ultimo');
        res.redirect('/admin/usuarios?ok=atualizado');
    },
    async excluirUsuario(req, res) {
        const id = Number(req.params.id);
        const resultado = usuarios.excluir(id, req.usuario.id_usuario);
        if (resultado === 'nao_encontrado') return res.status(404).render('erro', { titulo: 'Usuário não encontrado', codigo: 404, mensagem: 'O usuário não existe.' });
        if (resultado === 'proprio') return res.redirect('/admin/usuarios?erro=proprio');
        if (resultado === 'ultimo') return res.redirect('/admin/usuarios?erro=ultimo');
        res.redirect('/admin/usuarios?ok=excluido');
    },
    limpeza(req, res) { res.render('admin/limpeza', { titulo: 'Limpeza de dados', ok: req.query.ok, contagem: req.query.contagem }); },
    async limpar(req, res) {
        if (req.body.confirmacao !== 'APAGAR') return res.status(400).render('admin/limpeza', { titulo: 'Limpeza de dados', erro: 'Digite APAGAR para confirmar a ação.' });
        const acao = req.body.acao;
        const validas = ['eventos', 'equipes', 'atletas', 'partidas', 'arbitros', 'complementares', 'tudo'];
        if (!validas.includes(acao)) return res.status(400).render('admin/limpeza', { titulo: 'Limpeza de dados', erro: 'Ação inválida.' });
        const contagens = await sequelize.transaction(async (transaction) => {
            const out = {};
            const apagar = async (chave, Model) => { out[chave] = await Model.destroy({ where: {}, transaction }); };
            const apagarPartidas = async (where = {}) => {
                const ps = await Partida.findAll({ where, attributes: ['id_partida'], raw: true, transaction });
                const ids = ps.map((p) => p.id_partida);
                if (ids.length) {
                    out.estatisticas = (out.estatisticas || 0) + await EstatisticaPartida.destroy({ where: { partida_id: ids }, transaction });
                    out.arbitragens = (out.arbitragens || 0) + await Arbitragem.destroy({ where: { partida_id: ids }, transaction });
                }
                out.partidas = (out.partidas || 0) + await Partida.destroy({ where, transaction });
            };
            if (acao === 'eventos') { await apagarPartidas(); await apagar('eventos', Evento); }
            else if (acao === 'equipes') {
                await apagarPartidas();
                await Atleta.update({ equipe_id: null }, { where: { equipe_id: { [Op.ne]: null } }, transaction });
                await apagar('equipes', Equipe);
            } else if (acao === 'atletas') { await apagar('estatisticas', EstatisticaPartida); await apagar('atletas', Atleta); }
            else if (acao === 'partidas') { await apagar('estatisticas', EstatisticaPartida); await apagar('arbitragens', Arbitragem); await apagar('partidas', Partida); }
            else if (acao === 'arbitros') {
                const ids = await Arbitro.findAll({ attributes: ['id_arbitro'], raw: true, transaction });
                const todos = ids.map((a) => a.id_arbitro);
                if (todos.length) {
                    await Arbitragem.destroy({ where: { arbitro_principal_id: { [Op.in]: todos } }, transaction });
                    await Arbitragem.update({ arbitro_auxiliar_id: null }, { where: { arbitro_auxiliar_id: { [Op.in]: todos } }, transaction });
                    await Arbitragem.update({ comissario_id: null }, { where: { comissario_id: { [Op.in]: todos } }, transaction });
                }
                await apagar('arbitros', Arbitro);
            } else if (acao === 'complementares') { await apagar('estatisticas', EstatisticaPartida); await apagar('arbitragens', Arbitragem); }
            else { await apagar('estatisticas', EstatisticaPartida); await apagar('arbitragens', Arbitragem); await apagar('partidas', Partida); await apagar('atletas', Atleta); await apagar('arbitros', Arbitro); await apagar('equipes', Equipe); await apagar('eventos', Evento); }
            return out;
        });
        res.render('admin/limpeza', { titulo: 'Limpeza de dados', ok: 'Dados removidos com sucesso.', resultado: JSON.stringify(contagens) });
    }
};
module.exports = admin;
