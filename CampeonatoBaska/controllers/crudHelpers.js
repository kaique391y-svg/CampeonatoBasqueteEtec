const { mensagemErroBanco, renderFormulario, limparCampos } = require('../helpers/form');

// Ações comuns de edição e exclusão usadas pelas telas de cadastro.
function adicionarCrud(controlador, { Model, campos, carregarCampos, caminho, nome, validar, remover }) {
    const obterCampos = carregarCampos || (async () => campos);
    controlador.formEditar = async (req, res) => {
        const registro = await Model.findByPk(req.params.id, { raw: true });
        if (!registro) return res.status(404).render('erro', { titulo: 'Registro não encontrado', codigo: 404, mensagem: 'O registro solicitado não existe.' });
        const definicao = await obterCampos();
        if (registro.hora) registro.hora = String(registro.hora).slice(0, 5);
        renderFormulario(res, { titulo: `Editar ${nome}`, subtitulo: `Altere os dados de ${nome.toLowerCase()}.`, acao: `/${caminho}/${registro[Object.keys(registro).find((k) => k.startsWith('id_'))]}/editar`, voltar: `/${caminho}`, definicao, valores: registro, submitLabel: 'Salvar alterações' });
    };
    controlador.atualizar = async (req, res) => {
        const registro = await Model.findByPk(req.params.id);
        if (!registro) return res.status(404).render('erro', { titulo: 'Registro não encontrado', codigo: 404, mensagem: 'O registro solicitado não existe.' });
        const definicao = await obterCampos();
        const dados = limparCampos(req.body, definicao);
        let erro = validar ? validar(dados) : null;
        if (!erro) {
            try {
                await Model.update(dados, { where: { [registro.constructor.primaryKeyAttribute]: registro[registro.constructor.primaryKeyAttribute] } });
                return res.redirect(`/${caminho}?ok=atualizado`);
            } catch (e) { erro = mensagemErroBanco(e); if (!erro) throw e; }
        }
        renderFormulario(res, { titulo: `Editar ${nome}`, subtitulo: `Altere os dados de ${nome.toLowerCase()}.`, acao: `/${caminho}/${req.params.id}/editar`, voltar: `/${caminho}`, definicao, valores: dados, erro, status: 400, submitLabel: 'Salvar alterações' });
    };
    controlador.excluir = async (req, res) => {
        const registro = await Model.findByPk(req.params.id);
        if (!registro) return res.status(404).render('erro', { titulo: 'Registro não encontrado', codigo: 404, mensagem: 'O registro solicitado não existe.' });
        try {
            if (remover) await remover(registro);
            else await registro.destroy();
            res.redirect(`/${caminho}?ok=excluido`);
        } catch (e) {
            if (e.name === 'SequelizeForeignKeyConstraintError') return res.status(409).render('erro', { titulo: 'Não foi possível excluir', codigo: 409, mensagem: 'Este registro ainda está relacionado a outros dados. Remova primeiro os itens dependentes.' });
            throw e;
        }
    };
}
module.exports = adicionarCrud;
