const bcrypt = require('bcryptjs');
const pool = require('./utils/db');

async function createAdminUser() {
  try {
    const username = 'admin';
    const email = 'admin@sigpc.com';
    const password = 'admin123';
    const role = 'admin';

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Check if admin already exists
    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      console.log('Usuario administrador ya existe');
      return;
    }

    // Insert admin user
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *',
      [username, email, hashedPassword, role]
    );

    console.log('Usuario administrador creado exitosamente:', result.rows[0]);
  } catch (error) {
    console.error('Error creando usuario administrador:', error);
  } finally {
    pool.end();
  }
}

createAdminUser();