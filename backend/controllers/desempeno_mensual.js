const pool = require('../db');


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
        tipo: 'meta_alcanzada'
      },
      channelId: 'default'
    }));

    // Enviar mediante Expo.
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

    const errores = resultado.data?.filter(
      ticket => ticket.status === 'error'
    ) || [];

    if (errores.length > 0) {
      console.error('Errores en notificaciones:', errores);
    } else {
      console.log('Notificación de meta alcanzada enviada correctamente.');
    }

  } catch (error) {
    // Un error de notificaciones no debe impedir guardar las ventas.
    console.error('Error en notificación push:', error.message);
  }
};

// CALCULAR EL TOTAL DE VENTAS, CUMPLIMIENTO Y BONO
const calcularResultados = async (registros) => {

  // Consultar los rangos de bonos configurados.
  const resultadoRangos = await pool.query(
    `SELECT color, porcentaje_minimo, porcentaje_maximo, monto_bono
     FROM rangos_bonos
     ORDER BY porcentaje_minimo ASC`
  );

  const rangos = resultadoRangos.rows;

  return registros.map((registro) => {

    // Sumar los vestidos vendidos.
    const total_vestidos =
      registro.novia +
      registro.quince +
      registro.fiesta +
      registro.civil;

    // Calcular el porcentaje de cumplimiento.
    const porcentaje = (total_vestidos / registro.meta_ventas) * 100;

    const porcentaje_cumplimiento = Number(porcentaje.toFixed(2));

    // Buscar el rango de bono correspondiente.
    // El límite máximo no se incluye en el rango.
    const rango = rangos.find((r) => {
      const minimo = Number(r.porcentaje_minimo);
      const maximo = r.porcentaje_maximo === null
        ? null
        : Number(r.porcentaje_maximo);

      return porcentaje_cumplimiento >= minimo &&
        (maximo === null || porcentaje_cumplimiento < maximo);
    });

    return {
      ...registro,
      total_vestidos,
      porcentaje_cumplimiento,
      semaforo: rango ? rango.color : null,
      monto_bono: rango ? Number(rango.monto_bono) : null,
    };
  });
};


// CONSULTAR EL DESEMPEÑO DE TODAS LAS VENDEDORAS DE UN PERIODO
const obtenerDesempenoPorPeriodo = async (req, res) => {
  try {
    const { id_periodo } = req.params;

    // Comprobar que el periodo exista.
    const periodo = await pool.query(
      `SELECT id_periodo
       FROM periodos
       WHERE id_periodo = $1`,
      [id_periodo]
    );

    if (periodo.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'El periodo no existe.',
      });
    }

    // Consultar el desempeño y las metas individuales.
    const resultado = await pool.query(
      `SELECT
          d.id_desempeno,
          d.id_periodo,
          d.id_usuario,
          u.nombre,
          u.apellidop,
          u.apellidom,
          d.novia,
          d.quince,
          d.fiesta,
          d.civil,
          d.ventas_whatsapp,
          d.entregas,
          d.medidas,
          d.prospectos,
          d.fecha_actualizacion,
          mi.meta_ventas,
          mi.meta_prospectos
       FROM desempeno_mensual d
       INNER JOIN usuarios u
          ON d.id_usuario = u.id_usuario
       INNER JOIN metas_individuales mi
          ON d.id_periodo = mi.id_periodo
          AND d.id_usuario = mi.id_usuario
       WHERE d.id_periodo = $1
       ORDER BY u.nombre ASC`,
      [id_periodo]
    );

    // Agregar los cálculos del semáforo y bono.
    const desempenos = await calcularResultados(resultado.rows);

    res.json(desempenos);

  } catch (error) {
    console.error('Error al consultar desempeño:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo consultar el desempeño mensual.',
    });
  }
};


// CONSULTAR EL DESEMPEÑO DE LA VENDEDORA AUTENTICADA
const obtenerMiDesempeno = async (req, res) => {
  try {
    const { id_periodo } = req.params;
    const id_usuario = req.usuario.id_usuario;

    const resultado = await pool.query(
      `SELECT
          d.id_desempeno,
          d.id_periodo,
          d.id_usuario,
          d.novia,
          d.quince,
          d.fiesta,
          d.civil,
          d.ventas_whatsapp,
          d.entregas,
          d.medidas,
          d.prospectos,
          d.fecha_actualizacion,
          mi.meta_ventas,
          mi.meta_prospectos
       FROM desempeno_mensual d
       INNER JOIN metas_individuales mi
          ON d.id_periodo = mi.id_periodo
          AND d.id_usuario = mi.id_usuario
       WHERE d.id_periodo = $1
       AND d.id_usuario = $2`,
      [id_periodo, id_usuario]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'No tienes registros de desempeño para este periodo.',
      });
    }

    // Calcular el semáforo y bono.
    const desempenos = await calcularResultados(resultado.rows);

    res.json(desempenos[0]);

  } catch (error) {
    console.error('Error al consultar mi desempeño:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo consultar tu desempeño.',
    });
  }
};


// ACTUALIZAR EL DESEMPEÑO DE UNA VENDEDORA
const actualizarDesempeno = async (req, res) => {
  try {
    const { id_periodo, id_usuario } = req.params;

    const {
      novia,
      quince,
      fiesta,
      civil,
      ventas_whatsapp,
      entregas,
      medidas,
      prospectos,
    } = req.body;

    const cantidades = [
      novia,
      quince,
      fiesta,
      civil,
      ventas_whatsapp,
      entregas,
      medidas,
      prospectos,
    ];

    // Validar que todas las cantidades sean enteros no negativos.
    if (
      !cantidades.every(
        (cantidad) => Number.isInteger(cantidad) && cantidad >= 0
      )
    ) {
      return res.status(400).json({
        mensaje: 'Todas las cantidades deben ser números enteros iguales o mayores a cero.',
      });
    }

    // Comprobar que las ventas por WhatsApp no superen las ventas totales.
    const total_vestidos = novia + quince + fiesta + civil;

    if (ventas_whatsapp > total_vestidos) {
      return res.status(400).json({
        mensaje: 'Las ventas por WhatsApp no pueden superar el total de vestidos vendidos.',
      });
    }

    // Consultar las ventas anteriores y la meta de la vendedora.
    const desempenoAnterior = await pool.query(
      `SELECT
          (d.novia + d.quince + d.fiesta + d.civil) AS total_anterior,
          mi.meta_ventas
      FROM desempeno_mensual d
      INNER JOIN metas_individuales mi
          ON d.id_periodo = mi.id_periodo
          AND d.id_usuario = mi.id_usuario
      WHERE d.id_periodo = $1
      AND d.id_usuario = $2`,
      [id_periodo, id_usuario]
    );

    // Actualizar solamente si el periodo está activo.
    const resultado = await pool.query(
      `UPDATE desempeno_mensual d
       SET novia = $1,
           quince = $2,
           fiesta = $3,
           civil = $4,
           ventas_whatsapp = $5,
           entregas = $6,
           medidas = $7,
           prospectos = $8,
           fecha_actualizacion = CURRENT_TIMESTAMP
       FROM periodos p
       WHERE d.id_periodo = $9
       AND d.id_usuario = $10
       AND d.id_periodo = p.id_periodo
       AND p.estado = 'activo'
       RETURNING d.*`,
      [
        novia,
        quince,
        fiesta,
        civil,
        ventas_whatsapp,
        entregas,
        medidas,
        prospectos,
        id_periodo,
        id_usuario,
      ]
    );

    if (resultado.rowCount === 0) {

      // Comprobar si el periodo existe y está activo.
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

      if (periodo.rows[0].estado !== 'activo') {
        return res.status(400).json({
          mensaje: 'Solo puedes registrar resultados en periodos activos.',
        });
      }

      return res.status(404).json({
        mensaje: 'No existe un registro de desempeño para esta vendedora en el periodo.',
      });
    }

    // Comprobar si la vendedora alcanzó su meta por primera vez.
    if (desempenoAnterior.rowCount > 0) {
      const registroAnterior = desempenoAnterior.rows[0];

      const totalAnterior = Number(registroAnterior.total_anterior);
      const metaVentas = Number(registroAnterior.meta_ventas);

      // Enviar notificación únicamente al pasar de menos del 100 % al 100 % o más.
      if (totalAnterior < metaVentas && total_vestidos >= metaVentas) {
        await enviarNotificacionPush(
          Number(id_usuario),
          '¡Felicidades! 🎉',
          `Has alcanzado tu meta mensual de ${metaVentas} vestidos. ¡Excelente trabajo!`
        );
      }
    }

    res.json({
      mensaje: 'Desempeño actualizado correctamente.',
      desempeno: resultado.rows[0],
    });

  } catch (error) {
    console.error('Error al actualizar desempeño:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo actualizar el desempeño mensual.',
    });
  }
};


module.exports = {
  obtenerDesempenoPorPeriodo,
  obtenerMiDesempeno,
  actualizarDesempeno,
};
