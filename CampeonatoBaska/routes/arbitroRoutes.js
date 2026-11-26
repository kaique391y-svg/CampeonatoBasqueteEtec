const express = require('express');
const router = express.Router();
const ArbitroController = require('../controllers/arbitroController');

router.get('/', ArbitroController.index);
router.get('/novo', ArbitroController.novo);
router.post('/', ArbitroController.criar);

module.exports = router;
