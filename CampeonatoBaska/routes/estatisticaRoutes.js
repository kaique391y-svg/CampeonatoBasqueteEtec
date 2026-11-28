const express = require('express');
const router = express.Router();
const EstatisticaController = require('../controllers/estatisticaController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', EstatisticaController.index);
router.post('/', exigirAdmin, EstatisticaController.criar);
router.post('/:id/editar', exigirAdmin, EstatisticaController.atualizar);
router.post('/:id/excluir', exigirAdmin, EstatisticaController.excluir);

module.exports = router;
