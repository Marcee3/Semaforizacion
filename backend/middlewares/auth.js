const jwt = require('jsonwebtoken');
const pool = require('../db');

// Verificar que el usuario tenga una sesión válida.
const verificarToken = async (req, res, next) => {
    if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET no está configurado.');

    return res.status(500).json({
      mensaje: 'Error de configuración del servidor.',
    });
  }
  try {
    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith('Bearer ')) {
      return res.status(401).json({
        mensaje: 'No se proporcionó un token de acceso.',
      });
    }

    const token = encabezado.split(' ')[1];

    // Verificar el token.
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Consultar el usuario actual en PostgreSQL.
    const resultado = await pool.query(
      `SELECT id_usuario, nombre, rol, estado
       FROM usuarios
       WHERE id_usuario = $1`,
      [decoded.id_usuario]
    );

    if (resultado.rowCount === 0 || !resultado.rows[0].estado) {
      return res.status(401).json({
        mensaje: 'La cuenta no existe o está inactiva.',
      });
    }

    // Guardar los datos del usuario para las siguientes rutas.
    req.usuario = resultado.rows[0];

    next();

  } catch (error) {
    return res.status(401).json({
      mensaje: 'Token inválido o expirado.',
    });
  }
};

module.exports = verificarToken;