const express = require('express');
const router = express.Router();
const ArbitragemController = require('../controllers/arbitragemController');
const { exigirAdmin } = require('../middlewares/auth');

router.get('/', ArbitragemController.index);
router.post('/', exigirAdmin, ArbitragemController.salvar);
router.post('/:partidaId/excluir', exigirAdmin, ArbitragemController.excluir);

module.exports = router;
