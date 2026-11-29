
const express = require('express');
const router = express.Router();

const metasController = require('../controllers/metas_individuales');
const verificarToken = require('../middlewares/auth');
const verificarRol = require('../middlewares/roles');

// Todas las rutas necesitan autenticación.
router.use(verificarToken);

// Consultar las metas de un periodo (solo encargada).
router.get(
  '/periodo/:id_periodo',
  verificarRol('encargada'),
  metasController.obtenerMetasPorPeriodo
);

// Consultar la meta de la vendedora autenticada.
router.get(
  '/mi-meta/:id_periodo',
  metasController.obtenerMiMeta
);

// Registrar una meta (solo encargada).
router.post(
  '/',
  verificarRol('encargada'),
  metasController.crearMetaIndividual
);

// Modificar una meta (solo encargada).
router.put(
  '/:id',
  verificarRol('encargada'),
  metasController.actualizarMetaIndividual
);

module.exports = router;
