const express = require('express');
const router = express.Router();
const AtletaController = require('../controllers/atletaController');

router.get('/', AtletaController.index);
router.get('/novo', AtletaController.novo);
router.post('/', AtletaController.criar);

module.exports = router;
