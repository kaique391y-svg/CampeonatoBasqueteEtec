const express = require('express');
const router = express.Router();
const HomeController = require('../controllers/homeController');

// Rota para a página inicial
router.get('/', HomeController.index);

module.exports = router;
