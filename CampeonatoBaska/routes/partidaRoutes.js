const express = require('express');
const router = express.Router();
const PartidaController = require('../controllers/partidaController');

router.get('/', PartidaController.index);
router.get('/novo', PartidaController.novo);
router.post('/', PartidaController.criar);

module.exports = router;
