const express = require('express');
const router = express.Router();
const ArbitroController = require('../controllers/arbitroController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', ArbitroController.index);
router.get('/novo', exigirAdmin, ArbitroController.novo);
router.post('/', exigirAdmin, ArbitroController.criar);
router.get('/:id/editar', exigirAdmin, ArbitroController.formEditar);
router.post('/:id/editar', exigirAdmin, ArbitroController.atualizar);
router.post('/:id/excluir', exigirAdmin, ArbitroController.excluir);

module.exports = router;
