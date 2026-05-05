const express = require('express');
const router = express.Router();
const controller = require('./notificacion.controller');

// Obtener notificaciones del usuario
router.get('/', controller.getNotificaciones);

// Marcar como leída
router.put('/:id/leida', controller.marcarLeida);

module.exports = router;
