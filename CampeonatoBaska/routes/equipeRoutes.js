const express = require('express');
const router = express.Router();
const EquipeController = require('../controllers/equipeController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', EquipeController.index);
router.get('/novo', exigirAdmin, EquipeController.novo);
router.post('/', exigirAdmin, EquipeController.criar);
router.get('/:id/editar', exigirAdmin, EquipeController.formEditar);
router.post('/:id/editar', exigirAdmin, EquipeController.atualizar);
router.post('/:id/excluir', exigirAdmin, EquipeController.excluir);

module.exports = router;
