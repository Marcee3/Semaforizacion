require('dotenv').config();
const usuariosRoutes = require('./routes/usuarios');
const correosRoutes = require('./routes/correos');
const periodosRoutes = require('./routes/periodos');
const metasIndividualesRoutes = require('./routes/metas_individuales');
const desempenoRoutes = require('./routes/desempeno_mensual');

const express = require('express');
const cors = require('cors');
//const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());


app.use('/api/usuarios', usuariosRoutes);
app.use('/api/correos', correosRoutes);
app.use('/api/periodos', periodosRoutes);
app.use('/api/metas-individuales', metasIndividualesRoutes);
app.use('/api/desempeno', desempenoRoutes);

// Ruta para comprobar que el servidor funciona.
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Servidor funcionando',
  });
});

/* Ruta para comprobar la conexión con PostgreSQL.
app.get('/api/salud', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT NOW()');

    res.json({
      mensaje: 'Conexión con PostgreSQL correcta',
      fecha: resultado.rows[0].now,
    });
  } catch (error) {
    console.error('Error de PostgreSQL:', error.message);

    res.status(500).json({
      mensaje: 'No se pudo conectar con PostgreSQL',
    });
  }
});
*/
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});