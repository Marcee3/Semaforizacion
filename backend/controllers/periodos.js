
const pool = require('../db');

// CONSULTAR TODOS LOS PERIODOS
const obtenerPeriodos = async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT *
       FROM periodos
       ORDER BY anio DESC, mes DESC`
    );

    res.json(resultado.rows);

  } catch (error) {
    console.error('Error al consultar periodos:', error.message);

    res.status(500).json({
      mensaje: 'No se pudieron consultar los periodos.',
    });
  }
};


// CONSULTAR EL PERIODO ACTUAL
const obtenerPeriodoActual = async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT *
       FROM periodos
       WHERE CURRENT_DATE BETWEEN fecha_inicio AND fecha_fin
       AND estado = 'activo'
       LIMIT 1`
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'No existe un periodo activo para la fecha actual.',
      });
    }

    res.json(resultado.rows[0]);

  } catch (error) {
    console.error('Error al consultar periodo actual:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo consultar el periodo actual.',
    });
  }
};


// CONSULTAR UN PERIODO POR SU ID
const obtenerPeriodoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      `SELECT *
       FROM periodos
       WHERE id_periodo = $1`,
      [id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: 'El periodo no existe.',
      });
    }

    res.json(resultado.rows[0]);

  } catch (error) {
    console.error('Error al consultar periodo:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo consultar el periodo.',
    });
  }
};


// CREAR UN PERIODO
const crearPeriodo = async (req, res) => {
  try {
    const { mes, anio } = req.body;

    // Validar los datos.
    if (
      !Number.isInteger(mes) ||
      !Number.isInteger(anio) ||
      mes < 1 ||
      mes > 12 ||
      anio < 2026
    ) {
      return res.status(400).json({
        mensaje: 'Ingresa un mes y año válidos.',
      });
    }

    // Crear el periodo.
    const resultado = await pool.query(
      `INSERT INTO periodos
        (mes, anio, fecha_inicio, fecha_fin)
       VALUES (
        $1,
        $2,
        make_date($2, $1, 1),
        (make_date($2, $1, 1) + INTERVAL '1 month - 1 day')::date
       )
       RETURNING *`,
      [mes, anio]
    );

    res.status(201).json({
      mensaje: 'Periodo creado correctamente.',
      periodo: resultado.rows[0],
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        mensaje: 'Ya existe un periodo para ese mes y año.',
      });
    }

    console.error('Error al crear periodo:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo crear el periodo.',
    });
  }
};


// INICIAR UN PERIODO
const iniciarPeriodo = async (req, res) => {
  let conexion;

  try {
    conexion = await pool.connect();

    const { id } = req.params;

    await conexion.query('BEGIN');

    // Buscar el periodo.
    const periodo = await conexion.query(
      `SELECT *
       FROM periodos
       WHERE id_periodo = $1
       FOR UPDATE`,
      [id]
    );

    if (periodo.rowCount === 0) {
      await conexion.query('ROLLBACK');

      return res.status(404).json({
        mensaje: 'El periodo no existe.',
      });
    }

    if (periodo.rows[0].estado !== 'configuracion') {
      await conexion.query('ROLLBACK');

      return res.status(400).json({
        mensaje: 'El periodo no se encuentra en configuración.',
      });
    }

    // Comprobar que todas las vendedoras activas tengan una meta.
    const individuales = await conexion.query(
      `SELECT COUNT(*) AS faltantes
      FROM usuarios u
      WHERE u.rol = 'vendedora'
      AND u.estado = TRUE
      AND NOT EXISTS (
        SELECT 1
        FROM metas_individuales mi
        WHERE mi.id_usuario = u.id_usuario
        AND mi.id_periodo = $1
      )`,
      [id]
    );

    if (Number(individuales.rows[0].faltantes) > 0) {
      await conexion.query('ROLLBACK');

      return res.status(400).json({
        mensaje: 'Todas las vendedoras activas deben tener una meta individual antes de iniciar el periodo.',
      });
    }

    // Crear los registros de desempeño en cero.
    await conexion.query(
      `INSERT INTO desempeno_mensual
        (id_periodo, id_usuario)
       SELECT id_periodo, id_usuario
       FROM metas_individuales
       WHERE id_periodo = $1
       ON CONFLICT (id_periodo, id_usuario) DO NOTHING`,
      [id]
    );

    // Activar el periodo.
    const actualizado = await conexion.query(
      `UPDATE periodos
       SET estado = 'activo'
       WHERE id_periodo = $1
       RETURNING *`,
      [id]
    );

    await conexion.query('COMMIT');

    res.json({
      mensaje: 'Periodo iniciado correctamente.',
      periodo: actualizado.rows[0],
    });

  } catch (error) {
    if (conexion) {
      try {
        await conexion.query('ROLLBACK');
      } catch (errorRollback) {
        console.error('Error al revertir transacción:', errorRollback.message);
      }
    }

    console.error('Error al iniciar periodo:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo iniciar el periodo.',
    });

  } finally {
    if (conexion) {
      conexion.release();
    }
  }
};


// CERRAR UN PERIODO
const cerrarPeriodo = async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      `UPDATE periodos
       SET estado = 'cerrado'
       WHERE id_periodo = $1
       AND estado = 'activo'
       RETURNING *`,
      [id]
    );

    if (resultado.rowCount === 0) {
      return res.status(400).json({
        mensaje: 'El periodo no existe o no se encuentra activo.',
      });
    }

    res.json({
      mensaje: 'Periodo cerrado correctamente.',
      periodo: resultado.rows[0],
    });

  } catch (error) {
    console.error('Error al cerrar periodo:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo cerrar el periodo.',
    });
  }
};


module.exports = {
  obtenerPeriodos,
  obtenerPeriodoActual,
  obtenerPeriodoPorId,
  crearPeriodo,
  iniciarPeriodo,
  cerrarPeriodo,
};
