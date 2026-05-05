const express = require('express');
const router = express.Router();
const controller = require('./metas.controller');

router.get('/', controller.getMetas);
router.post('/', controller.crearMeta);
router.put('/:id', controller.actualizarMeta);
router.delete('/:id', controller.eliminarMeta);
router.post('/ahorro', controller.registrarAhorro);

module.exports = router;
