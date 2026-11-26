const express = require('express');
const router = express.Router();
const EstatisticaController = require('../controllers/estatisticaController');

router.get('/', EstatisticaController.index);

module.exports = router;
