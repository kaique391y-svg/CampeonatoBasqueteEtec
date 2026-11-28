const express = require('express');
const router = express.Router();
const AtletaController = require('../controllers/atletaController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', AtletaController.index);
router.get('/novo', exigirAdmin, AtletaController.novo);
router.post('/', exigirAdmin, AtletaController.criar);
router.get('/:id/editar', exigirAdmin, AtletaController.formEditar);
router.post('/:id/editar', exigirAdmin, AtletaController.atualizar);
router.post('/:id/excluir', exigirAdmin, AtletaController.excluir);

module.exports = router;
