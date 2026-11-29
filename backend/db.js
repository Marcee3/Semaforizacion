const { Pool } = require('pg');
require('dotenv').config();

// Crea el grupo de conexiones a PostgreSQL.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

module.exports = pool;