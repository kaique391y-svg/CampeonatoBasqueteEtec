const express = require('express');
const router = express.Router();
const EventoController = require('../controllers/eventoController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', EventoController.index);
router.get('/novo', exigirAdmin, EventoController.novo);
router.post('/', exigirAdmin, EventoController.criar);
router.get('/:id/editar', exigirAdmin, EventoController.formEditar);
router.post('/:id/editar', exigirAdmin, EventoController.atualizar);
router.post('/:id/excluir', exigirAdmin, EventoController.excluir);

module.exports = router;
