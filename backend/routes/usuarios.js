const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const verificarToken = require('../middlewares/auth');
const verificarRol = require('../middlewares/roles');

const router = express.Router();

// REGISTRO
router.post('/registro', async (req, res) => {
  try {
    const {
      nombre,
      apellidop,
      apellidom,
      telefono,
      correo,
      contrasena,
    } = req.body;

    // Validar los campos obligatorios.
    if (
      !nombre?.trim() ||
      !apellidop?.trim() ||
      !apellidom?.trim() ||
      !correo?.trim() ||
      !contrasena
    ) {
      return res.status(400).json({
        mensaje: 'Completa todos los campos obligatorios.',
      });
    }

    // Validar longitud de contraseña.
    if (contrasena.length < 8) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener al menos 8 caracteres.',
      });
    }
    const correoNormalizado = correo.trim().toLowerCase();

    // Comprobar que el correo no esté registrado.
    const existente = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE correo = $1',
      [correoNormalizado]
    );

    if (existente.rowCount > 0) {
      return res.status(409).json({
        mensaje: 'Este correo ya está registrado.',
      });
    }

    // Nunca guardar la contraseña original.
    const passwordHash = await bcrypt.hash(contrasena, 12);

    // Insertar el usuario en PostgreSQL.
    const resultado = await pool.query(
      `INSERT INTO usuarios
        (nombre, apellidop, apellidom, telefono, correo, contrasena)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_usuario, nombre, apellidop, apellidom, correo`,
      [
        nombre.trim(),
        apellidop.trim(),
        apellidom.trim(),
        telefono?.trim() || null,
        correoNormalizado,
        passwordHash,
      ]
    );

    return res.status(201).json({
      mensaje: 'Registro correcto.',
      usuario: resultado.rows[0],
    });
  } catch (error) {
    console.error('Error en registro:', error.message);

    if (error.code === '23505') {
    return res.status(409).json({
      mensaje: 'Este correo ya está registrado.',
    });
  }
    return res.status(500).json({
      mensaje: 'Ocurrió un error al registrar la cuenta.',
    });
  }
});

// INICIO DE SESIÓN
router.post('/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (!correo?.trim() || !contrasena) {
      return res.status(400).json({
        mensaje: 'Ingresa tu correo y contraseña.',
      });
    }

    // Buscar al usuario.
    const resultado = await pool.query(
      `SELECT
          id_usuario,
          nombre,
          apellidop,
          apellidom,
          correo,
          contrasena,
          rol,
          estado
       FROM usuarios
       WHERE correo = $1`,
      [correo.trim().toLowerCase()]
    );

    if (resultado.rowCount === 0) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos.',
      });
    }

    const usuario = resultado.rows[0];

    // Comprobar si la cuenta está activa.
    if (!usuario.estado) {
      return res.status(403).json({
        mensaje: 'Tu cuenta se encuentra inactiva.',
      });
    }

    // Comprobar contraseña.
    const coincide = await bcrypt.compare(
      contrasena,
      usuario.contrasena
    );

    if (!coincide) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos.',
      });
    }

    // Comprobar que exista la clave secreta.
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        mensaje: 'Error de configuración del servidor.',
      });
    }
    
    // Generar token.
    const token = jwt.sign(
      { id_usuario: usuario.id_usuario },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    return res.json({
      mensaje: 'Inicio de sesión correcto.',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        apellidop: usuario.apellidop,
        apellidom: usuario.apellidom,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });

  } catch (error) {
    console.error('Error en login:', error.message);

    return res.status(500).json({
      mensaje: 'Ocurrió un error al iniciar sesión.',
    });
  }
});

// CONSULTAR TODAS LAS VENDEDORAS (solo encargada)
router.get(
  '/vendedoras/todas',
  verificarToken,
  verificarRol('encargada'),
  async (req, res) => {
    try {
      const resultado = await pool.query(
        `SELECT
            id_usuario,
            nombre,
            apellidop,
            apellidom,
            estado
         FROM usuarios
         WHERE rol = 'vendedora'
         ORDER BY nombre ASC`
      );

      res.json({
        vendedoras: resultado.rows
      });

    } catch (error) {
      console.error('Error al consultar todas las vendedoras:', error.message);

      res.status(500).json({
        mensaje: 'No se pudieron consultar las vendedoras.'
      });
    }
  }
);

//VENDEDORAS ACTIVAS
router.get(
    '/vendedoras',
    verificarToken,
    verificarRol('encargada'),
    async (req, res) => {
        try {
            const resultado = await pool.query(`
                SELECT id_usuario, nombre, apellidop, apellidom
                FROM usuarios
                WHERE rol = 'vendedora'
                AND estado = TRUE
                ORDER BY nombre ASC
            `);

            res.json({
                vendedoras: resultado.rows
            });

        } catch (error) {
            console.error('Error al obtener vendedoras:', error);
            res.status(500).json({
                mensaje: 'Error al obtener las vendedoras.'
            });
        }
    }
);

// CAMBIAR ESTADO DE UNA VENDEDORA (solo encargada)
router.patch(
  '/vendedoras/:id/estado',
  verificarToken,
  verificarRol('encargada'),
  async (req, res) => {
    try {
      const idUsuario = Number(req.params.id);
      const { estado } = req.body;

      // Validar el ID.
      if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).json({
          mensaje: 'El identificador de la vendedora no es válido.'
        });
      }

      // El estado debe ser un valor booleano.
      if (typeof estado !== 'boolean') {
        return res.status(400).json({
          mensaje: 'El estado debe ser activo o inactivo.'
        });
      }

      // Comprobar que exista y que sea una vendedora.
      const existente = await pool.query(
        `SELECT id_usuario
         FROM usuarios
         WHERE id_usuario = $1
         AND rol = 'vendedora'`,
        [idUsuario]
      );

      if (existente.rowCount === 0) {
        return res.status(404).json({
          mensaje: 'No se encontró la vendedora.'
        });
      }

      // Actualizar el estado.
      const resultado = await pool.query(
        `UPDATE usuarios
         SET estado = $1
         WHERE id_usuario = $2
         RETURNING
           id_usuario,
           nombre,
           apellidop,
           apellidom,
           estado`,
        [estado, idUsuario]
      );

      return res.json({
        mensaje: estado
          ? 'La vendedora ha sido activada correctamente.'
          : 'La vendedora ha sido desactivada correctamente.',
        vendedora: resultado.rows[0]
      });

    } catch (error) {
      console.error('Error al cambiar estado de vendedora:', error.message);

      return res.status(500).json({
        mensaje: 'No se pudo modificar el estado de la vendedora.'
      });
    }
  }
);

// REGISTRAR TOKEN DE NOTIFICACIONES DEL DISPOSITIVO
router.post(
  '/dispositivo-token',
  verificarToken,
  async (req, res) => {
    try {
      const { expoPushToken } = req.body;

      // Validar que se haya enviado el token.
      if (
        typeof expoPushToken !== 'string' ||
        !expoPushToken.trim()
      ) {
        return res.status(400).json({
          mensaje: 'El token de notificaciones no es válido.'
        });
      }

      // Registrar o actualizar el dispositivo del usuario autenticado.
      await pool.query(
        `INSERT INTO dispositivos_notificaciones
          (id_usuario, expo_push_token, activo)
         VALUES ($1, $2, TRUE)
         ON CONFLICT (expo_push_token)
         DO UPDATE SET
           id_usuario = EXCLUDED.id_usuario,
           activo = TRUE,
           fecha_registro = CURRENT_TIMESTAMP`,
        [req.usuario.id_usuario, expoPushToken.trim()]
      );

      return res.status(200).json({
        mensaje: 'Dispositivo registrado correctamente.'
      });

    } catch (error) {
      console.error(
        'Error al registrar dispositivo:',
        error.message
      );

      return res.status(500).json({
        mensaje: 'No se pudo registrar el dispositivo.'
      });
    }
  }
);


// ENVIAR NOTIFICACIÓN DE PRUEBA AL USUARIO AUTENTICADO
router.post(
  '/notificacion-prueba',
  verificarToken,
  async (req, res) => {
    try {
      // Buscar los dispositivos activos del usuario.
      const resultado = await pool.query(
        `SELECT expo_push_token
         FROM dispositivos_notificaciones
         WHERE id_usuario = $1
         AND activo = TRUE`,
        [req.usuario.id_usuario]
      );

      // Comprobar que tenga un dispositivo registrado.
      if (resultado.rowCount === 0) {
        return res.status(404).json({
          mensaje: 'No tienes dispositivos registrados para recibir notificaciones.'
        });
      }

      // Preparar las notificaciones.
      const mensajes = resultado.rows.map(dispositivo => ({
        to: dispositivo.expo_push_token,
        sound: 'default',
        title: '¡Notificación de prueba!',
        body: 'Las notificaciones de Semaforización funcionan correctamente.',
        data: {
          tipo: 'prueba'
        },
        channelId: 'default'
      }));

      // Enviar las notificaciones al servicio de Expo.
      const respuestaExpo = await fetch(
        'https://exp.host/--/api/v2/push/send',
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Accept-encoding': 'gzip, deflate',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(mensajes)
        }
      );

      const resultadoExpo = await respuestaExpo.json();

      // Comprobar si Expo aceptó la solicitud.
      if (!respuestaExpo.ok) {
        console.error('Error de Expo:', resultadoExpo);

        return res.status(502).json({
          mensaje: 'No se pudieron enviar las notificaciones.'
        });
      }

      // Comprobar si Expo reportó errores en algún dispositivo.
      const errores = resultadoExpo.data?.filter(
        ticket => ticket.status === 'error'
      ) || [];

      if (errores.length > 0) {
        console.error('Errores al enviar notificaciones:', errores);

        return res.status(502).json({
          mensaje: 'Expo reportó un error al enviar la notificación.',
          errores
        });
      }

      return res.json({
        mensaje: 'Notificación enviada correctamente.'
      });

    } catch (error) {
      console.error('Error al enviar notificación:', error.message);

      return res.status(500).json({
        mensaje: 'Ocurrió un error al enviar la notificación.'
      });
    }
  }
);

module.exports = router;
