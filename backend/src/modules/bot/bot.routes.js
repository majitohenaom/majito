const express = require('express');
const router = express.Router();
const controller = require('./bot.controller');

router.post('/preguntar', controller.preguntar);

module.exports = router;
