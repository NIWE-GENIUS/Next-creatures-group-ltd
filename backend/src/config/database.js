
// backend/src/config/database.js
// PostgreSQL connection pool for local development and Neon production.

const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const databaseUrl = process.env.DATABASE_URL;

// Use DATABASE_URL for Neon.
// Use individual DB variables for local development.
const databaseConfig = databaseUrl
  ? {
      connectionString: databaseUrl,
      // Neon connection string must include sslmode=require.
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      database: process.env.DB_NAME || 'ncg-db',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      ssl: process.env.DB_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false,
    };

const pool = new Pool({
  ...databaseConfig,

  // Conservative connection limits for Neon.
  max: parseInt(process.env.DB_POOL_MAX, 10) || 10,
  min: parseInt(process.env.DB_POOL_MIN, 10) || 0,

  idleTimeoutMillis:
    parseInt(process.env.DB_IDLE_TIMEOUT, 10) || 30000,

  connectionTimeoutMillis:
    parseInt(process.env.DB_CONNECT_TIMEOUT, 10) || 10000,

  statement_timeout:
    parseInt(process.env.DB_STATEMENT_TIMEOUT, 10) || 30000,

  query_timeout:
    parseInt(process.env.DB_QUERY_TIMEOUT, 10) || 30000,

  application_name: 'ncg-platform-api',

  allowExitOnIdle: !isProduction,
});

// Handle unexpected pool errors.
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

// Pool statistics for monitoring.
function poolStats() {
  return {
    total: pool.totalCount,
    idle: pool.idleCount,
    waiting: pool.waitingCount,
    max: pool.options.max,
    min: pool.options.min,
  };
}

module.exports = pool;
module.exports.poolStats = poolStats;
