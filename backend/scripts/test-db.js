
// backend/scripts/test-db.js
// Test PostgreSQL connection (local PostgreSQL or Neon)

require('dotenv').config();

const pool = require('../src/config/database');

async function main() {
  try {
    console.log('\nTesting PostgreSQL connection...\n');

    // Test connection and identify the database.
    const result = await pool.query(`
      SELECT
        current_database() AS database,
        current_user AS username,
        current_schema() AS schema,
        NOW() AS server_time
    `);

    const info = result.rows[0];

    console.log('Connection successful!');
    console.log('Database:', info.database);
    console.log('User:', info.username);
    console.log('Schema:', info.schema);
    console.log('Server time:', info.server_time);

    // Count tables in the public schema.
    const tablesResult = await pool.query(`
      SELECT COUNT(*)::int AS total
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    `);

    console.log('\nTotal tables:', tablesResult.rows[0].total);

    // Display table names.
    const tableList = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log('\nAvailable tables:');

    tableList.rows.forEach((table) => {
      console.log('-', table.table_name);
    });

    // Check whether the users table exists.
    const usersExists = await pool.query(`
      SELECT to_regclass('public.users') IS NOT NULL AS exists
    `);

    if (usersExists.rows[0].exists) {
      const users = await pool.query(
        'SELECT COUNT(*)::int AS total FROM public.users'
      );

      console.log('\nTotal users:', users.rows[0].total);
    } else {
      console.log('\nUsers table was not found.');
    }

    console.log('\nAll database connection tests passed!\n');

  } catch (error) {
    console.error('\nDatabase test failed!');
    console.error('Error:', error.message);
    process.exitCode = 1;

  } finally {
    await pool.end();
  }
}

main();
