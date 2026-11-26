const express = require('express');
const router = express.Router();
const EquipeController = require('../controllers/equipeController');

router.get('/', EquipeController.index);
router.get('/novo', EquipeController.novo);
router.post('/', EquipeController.criar);

module.exports = router;
