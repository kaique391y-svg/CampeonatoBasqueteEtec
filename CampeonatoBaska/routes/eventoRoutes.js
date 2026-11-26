const express = require('express');
const router = express.Router();
const EventoController = require('../controllers/eventoController');

router.get('/', EventoController.index);
router.get('/novo', EventoController.novo);
router.post('/', EventoController.criar);

module.exports = router;
