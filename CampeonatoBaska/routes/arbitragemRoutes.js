const express = require('express');
const router = express.Router();
const ArbitragemController = require('../controllers/arbitragemController');

router.get('/', ArbitragemController.index);
router.post('/', ArbitragemController.salvar);

module.exports = router;
