const express = require('express');
const router = express.Router();
const PartidaController = require('../controllers/partidaController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', PartidaController.index);
router.get('/novo', exigirAdmin, PartidaController.novo);
router.post('/', exigirAdmin, PartidaController.criar);
router.get('/:id/editar', exigirAdmin, PartidaController.formEditar);
router.post('/:id/editar', exigirAdmin, PartidaController.atualizar);
router.post('/:id/excluir', exigirAdmin, PartidaController.excluir);

module.exports = router;
