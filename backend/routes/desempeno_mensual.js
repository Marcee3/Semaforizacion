
const express = require('express');
const router = express.Router();

const desempenoController = require('../controllers/desempeno_mensual');
const verificarToken = require('../middlewares/auth');
const verificarRol = require('../middlewares/roles');

// Todas las rutas necesitan autenticación.
router.use(verificarToken);

// Consultar el desempeño de todas las vendedoras (solo encargada).
router.get(
  '/periodo/:id_periodo',
  verificarRol('encargada'),
  desempenoController.obtenerDesempenoPorPeriodo
);

// Consultar el desempeño propio (solo vendedora).
router.get(
  '/mi-desempeno/:id_periodo',
  verificarRol('vendedora'),
  desempenoController.obtenerMiDesempeno
);

// Actualizar el desempeño de una vendedora (solo encargada).
router.put(
  '/:id_periodo/:id_usuario',
  verificarRol('encargada'),
  desempenoController.actualizarDesempeno
);

module.exports = router;
