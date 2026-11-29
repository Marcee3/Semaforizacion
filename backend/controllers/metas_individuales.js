const pool = require('../db');
const { enviarCorreo } = require('../services/correo');


// ENVIAR NOTIFICACIÓN PUSH A UNA VENDEDORA
const enviarNotificacionPush = async (idUsuario, titulo, mensaje) => {
  try {
    // Buscar los dispositivos activos de la vendedora.
    const dispositivos = await pool.query(
      `SELECT expo_push_token
       FROM dispositivos_notificaciones
       WHERE id_usuario = $1
       AND activo = TRUE`,
      [idUsuario]
    );

    // Si no tiene dispositivos registrados, no enviar nada.
    if (dispositivos.rowCount === 0) {
      console.log('La vendedora no tiene dispositivos registrados.');
      return;
    }

    // Preparar las notificaciones.
    const mensajes = dispositivos.rows.map(dispositivo => ({
      to: dispositivo.expo_push_token,
      sound: 'default',
      title: titulo,
      body: mensaje,
      data: {
        tipo: 'actualizacion_meta'
      },
      channelId: 'default'
    }));

    // Enviar las notificaciones mediante Expo.
    const respuesta = await fetch(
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

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      console.error('Error al enviar notificación:', resultado);
      return;
    }

    // Revisar si Expo reportó errores.
    const errores = resultado.data?.filter(
      ticket => ticket.status === 'error'
    ) || [];

    if (errores.length > 0) {
      console.error('Errores en notificaciones:', errores);
    } else {
      console.log('Notificación push enviada correctamente.');
    }

  } catch (error) {
    // Un error en las notificaciones no debe impedir
    // que se registre o actualice una meta.
    console.error('Error en notificación push:', error.message);
  }
};

// CONSULTAR TODAS LAS METAS DE UN PERIODO
const obtenerMetasPorPeriodo = async (req, res) => {
  try {
    const { id_periodo } = req.params;

    const resultado = await pool.query(
      `SELECT
          mi.id_meta_individual,
          mi.id_periodo,
          mi.id_usuario,
          u.nombre,
          u.apellidop,
          u.apellidom,
          mi.meta_ventas,
          mi.meta_prospectos
       FROM metas_individuales mi
       INNER JOIN usuarios u
          ON mi.id_usuario = u.id_usuario
       WHERE mi.id_periodo = $1
       ORDER BY u.nombre ASC`,
      [id_periodo]
    );

    res.json(resultado.rows);

  } catch (error) {
    console.error('Error al consultar metas:', error.message);

    res.status(500).json({
      mensaje: 'No se pudieron consultar las metas.',
    });
  }
};


// CONSULTAR LA META DE LA VENDEDORA AUTENTICADA
const obtenerMiMeta = async (req, res) => {
  try {
    const { id_periodo } = req.params;
    const id_usuario = req.usuario.id_usuario;

    const resultado = await pool.query(
      `SELECT
          id_meta_individual,
          id_periodo,
          id_usuario,
          meta_ventas,
          meta_prospectos
       FROM metas_individuales
       WHERE id_periodo = $1
       AND id_usuario = $2`,
      [id_periodo, id_usuario]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'No tienes metas asignadas para este periodo.',
      });
    }

    res.json(resultado.rows[0]);

  } catch (error) {
    console.error('Error al consultar mi meta:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo consultar tu meta.',
    });
  }
};


// REGISTRAR UNA META INDIVIDUAL
const crearMetaIndividual = async (req, res) => {
  try {
    const {
      id_periodo,
      id_usuario,
      meta_ventas,
      meta_prospectos,
    } = req.body;

    // Validar los datos.
    if (
      !Number.isInteger(id_periodo) ||
      !Number.isInteger(id_usuario) ||
      !Number.isInteger(meta_ventas) ||
      !Number.isInteger(meta_prospectos) ||
      id_periodo <= 0 ||
      id_usuario <= 0 ||
      meta_ventas <= 0 ||
      meta_prospectos < 0
    ) {
      return res.status(400).json({
        mensaje: 'Verifica los datos de la meta. Las ventas deben ser mayores a cero y los prospectos no pueden ser negativos.',
      });
    }

    // Comprobar que el periodo exista y esté en configuración.
    const periodo = await pool.query(
      `SELECT estado
       FROM periodos
       WHERE id_periodo = $1`,
      [id_periodo]
    );

    if (periodo.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'El periodo no existe.',
      });
    }

    if (periodo.rows[0].estado !== 'configuracion') {
      return res.status(400).json({
        mensaje: 'Solo puedes asignar metas a periodos en configuración.',
      });
    }

    // Comprobar que el usuario sea una vendedora activa.
    const usuario = await pool.query(
      `SELECT id_usuario, nombre, apellidop, apellidom, correo
      FROM usuarios
      WHERE id_usuario = $1
      AND rol = 'vendedora'
      AND estado = TRUE`,
      [id_usuario]
    );

    if (usuario.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'La vendedora no existe o se encuentra inactiva.',
      });
    }

    // Registrar la meta.
    const resultado = await pool.query(
      `INSERT INTO metas_individuales
        (id_periodo, id_usuario, meta_ventas, meta_prospectos)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id_periodo, id_usuario, meta_ventas, meta_prospectos]
    );

    //Mensaje de meta y Enviar notificación por correo.
    const vendedora = usuario.rows[0];

    // Enviar notificación push a la vendedora.
    await enviarNotificacionPush(
      vendedora.id_usuario,
      '¡Nuevas metas asignadas!',
      `Tu meta mensual es de ${meta_ventas} vestidos y ${meta_prospectos} prospectos.`
    );

    // Enviar notificación por correo
    await enviarCorreo(
      vendedora.correo,
      'Nuevas metas asignadas - Semaforización',
      `
        <h2>¡Hola, ${vendedora.nombre}!</h2>

        <p>Se han asignado tus metas para un nuevo periodo.</p>

        <h3>Tus objetivos son:</h3>

        <ul>
          <li>Meta de vestidos: ${meta_ventas}</li>
          <li>Meta de prospectos: ${meta_prospectos}</li>
        </ul>

        <p>Puedes consultar tu progreso desde la aplicación
        de Semaforización.</p>
      `
    );

    res.status(201).json({
      mensaje: 'Meta individual registrada correctamente.',
      meta: resultado.rows[0],
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        mensaje: 'Esta vendedora ya tiene una meta asignada para ese periodo.',
      });
    }

    console.error('Error al registrar meta:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo registrar la meta individual.',
    });
  }
};


// MODIFICAR UNA META INDIVIDUAL
const actualizarMetaIndividual = async (req, res) => {
  try {
    const { id } = req.params;
    const { meta_ventas, meta_prospectos } = req.body;

    // Validar los datos.
    if (
      !Number.isInteger(meta_ventas) ||
      !Number.isInteger(meta_prospectos) ||
      meta_ventas <= 0 ||
      meta_prospectos < 0
    ) {
      return res.status(400).json({
        mensaje: 'Las ventas deben ser mayores a cero y los prospectos no pueden ser negativos.',
      });
    }

    // Actualizar únicamente si el periodo sigue en configuración.
    const resultado = await pool.query(
      `UPDATE metas_individuales mi
       SET meta_ventas = $1,
           meta_prospectos = $2
       FROM periodos p
       WHERE mi.id_meta_individual = $3
       AND mi.id_periodo = p.id_periodo
       AND p.estado = 'configuracion'
       RETURNING mi.*`,
      [meta_ventas, meta_prospectos, id]
    );

    if (resultado.rowCount === 0) {
      // Comprobar si la meta existe.
      const meta = await pool.query(
        `SELECT mi.id_meta_individual, p.estado
         FROM metas_individuales mi
         INNER JOIN periodos p
           ON mi.id_periodo = p.id_periodo
         WHERE mi.id_meta_individual = $1`,
        [id]
      );

      if (meta.rowCount === 0) {
        return res.status(404).json({
          mensaje: 'La meta individual no existe.',
        });
      }

      return res.status(400).json({
        mensaje: 'No puedes modificar metas de un periodo que ya inició o está cerrado.',
      });
    }

    // Consultar los datos de la vendedora.
    const usuario = await pool.query(
      `SELECT nombre, correo
      FROM usuarios
      WHERE id_usuario = $1`,
      [resultado.rows[0].id_usuario]
    );

    if (usuario.rowCount > 0) {
      const vendedora = usuario.rows[0];

      // Enviar notificación push a la vendedora.
      await enviarNotificacionPush(
        resultado.rows[0].id_usuario,
        '¡Tus metas han sido actualizadas!',
        `Tu nueva meta es de ${meta_ventas} vestidos y ${meta_prospectos} prospectos.`
      );
      
      // Enviar notificación por correo.
      await enviarCorreo(
        vendedora.correo,
        'Actualización de metas - Semaforización',
        `
          <h2>¡Hola, ${vendedora.nombre}!</h2>

          <p>La encargada ha actualizado tus metas para el periodo.</p>

          <h3>Tus nuevos objetivos son:</h3>

          <ul>
            <li>Meta de vestidos: ${meta_ventas}</li>
            <li>Meta de prospectos: ${meta_prospectos}</li>
          </ul>

          <p>Consulta tus nuevos objetivos desde la aplicación
          de Semaforización.</p>
        `
      );
    }

    res.json({
      mensaje: 'Meta individual actualizada correctamente.',
      meta: resultado.rows[0],
    });

  } catch (error) {
    console.error('Error al actualizar meta:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo actualizar la meta individual.',
    });
  }
};


module.exports = {
  obtenerMetasPorPeriodo,
  obtenerMiMeta,
  crearMetaIndividual,
  actualizarMetaIndividual,
};
