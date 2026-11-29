const express = require('express');

const router = express.Router();

// Controlador.
const periodosController = require('../controllers/periodos');

// Middlewares.
const verificarToken = require('../middlewares/auth');
const verificarRol = require('../middlewares/roles');

// Todas las rutas requieren una sesión válida.
router.use(verificarToken);

// CONSULTAS (encargada y vendedora).
router.get('/', periodosController.obtenerPeriodos);

router.get('/actual', periodosController.obtenerPeriodoActual);

router.get('/:id', periodosController.obtenerPeriodoPorId);

// OPERACIONES ADMINISTRATIVAS (solo encargada).
router.post(
  '/',
  verificarRol('encargada'),
  periodosController.crearPeriodo
);

router.patch(
  '/:id/iniciar',
  verificarRol('encargada'),
  periodosController.iniciarPeriodo
);

router.patch(
  '/:id/cerrar',
  verificarRol('encargada'),
  periodosController.cerrarPeriodo
);

module.exports = router;