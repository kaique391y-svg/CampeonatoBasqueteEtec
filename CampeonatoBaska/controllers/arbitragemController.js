const { Partida, Equipe, Arbitro, Arbitragem } = require('../models');

// Monta a tela. "valores" traz o que o usuário enviou quando o formulário volta com erro.
async function montarTela(req, res, { erro = null, valores = null, status = 200 } = {}) {
    const [partidas, arbitros] = await Promise.all([
        Partida.findAll({
            include: [
                { model: Equipe, as: 'equipeCasa' },
                { model: Equipe, as: 'equipeVisitante' }
            ],
            order: [['data', 'ASC'], ['hora', 'ASC']],
            raw: true,
            nest: true
        }),
        Arbitro.findAll({ order: [['nome', 'ASC']], raw: true })
    ]);

    // Partida escolhida: a pedida na URL/formulário, senão a primeira agendada, senão a primeira da lista
    const idPedido = Number((valores && valores.partida_id) || req.query.partida);
    const partida =
        partidas.find((p) => p.id_partida === idPedido) ||
        partidas.find((p) => p.status === 'Agendada') ||
        partidas[0] ||
        null;

    // Escolhas atuais: as do formulário com erro ou as já salvas no banco
    let atual = {};
    if (partida) {
        atual = valores || (await Arbitragem.findOne({ where: { partida_id: partida.id_partida }, raw: true })) || {};
    }

    const opcoes = (selecionado) =>
        arbitros.map((a) => ({ id: a.id_arbitro, nome: a.nome, selecionado: Number(selecionado) === a.id_arbitro }));

    const temArbitragem = Boolean(atual.id_arbitragem);
    res.status(status).render('arbitragem', {
        titulo: 'Arbitragem',
        partida,
        partidas: partidas.map((p) => ({ ...p, selecionada: Boolean(partida) && p.id_partida === partida.id_partida })),
        semArbitros: arbitros.length === 0,
        principal: opcoes(atual.arbitro_principal_id),
        auxiliar: opcoes(atual.arbitro_auxiliar_id),
        comissario: opcoes(atual.comissario_id),
        ok: req.query.ok,
        temArbitragem,
        erro
    });
}

const ArbitragemController = {
    index: (req, res) => montarTela(req, res),

    // Uma partida tem no máximo uma arbitragem: se já existe, atualiza; se não, cria
    salvar: async (req, res) => {
        const partidaId = Number(req.body.partida_id) || null;
        const principal = Number(req.body.arbitro_principal_id) || null;
        const auxiliar = Number(req.body.arbitro_auxiliar_id) || null;
        const comissario = Number(req.body.comissario_id) || null;

        const escolhidos = [principal, auxiliar, comissario].filter(Boolean);
        let erro = null;
        if (!partidaId) erro = 'Escolha a partida.';
        else if (!principal) erro = 'Escolha o árbitro principal.';
        else if (new Set(escolhidos).size !== escolhidos.length) erro = 'O mesmo árbitro não pode ocupar duas funções na mesma partida.';

        if (erro) return montarTela(req, res, { erro, valores: req.body, status: 400 });

        const dados = {
            partida_id: partidaId,
            arbitro_principal_id: principal,
            arbitro_auxiliar_id: auxiliar,
            comissario_id: comissario
        };

        const existente = await Arbitragem.findOne({ where: { partida_id: partidaId } });
        if (existente) await existente.update(dados);
        else await Arbitragem.create(dados);

        res.redirect(`/arbitragem?partida=${partidaId}&ok=1`);
    },
    excluir: async (req, res) => {
        const partidaId = Number(req.params.partidaId);
        const registro = await Arbitragem.findOne({ where: { partida_id: partidaId } });
        if (!registro) return res.status(404).render('erro', { titulo: 'Arbitragem não encontrada', codigo: 404, mensagem: 'Esta partida não possui arbitragem cadastrada.' });
        await Arbitragem.destroy({ where: { partida_id: partidaId } });
        res.redirect(`/arbitragem?partida=${partidaId}&ok=excluido`);
    }
};

module.exports = ArbitragemController;
