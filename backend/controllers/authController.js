// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../utils/db');
const { validationResult } = require('express-validator');

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '24h' });
}

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    let { username, email, password } = req.body;
    username = (username || '').trim().toLowerCase();
    email = (email || '').trim().toLowerCase();

    const exists = await pool.query(
      'SELECT 1 FROM users WHERE email=$1 OR username=$2',
      [email, username]
    );
    if (exists.rows.length) return res.status(409).json({ message: 'Email o username ya existen' });

    const hash = await bcrypt.hash(password, 10);
    const role = 'usuario';

    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1,$2,$3,$4)
       RETURNING id, username, email, role, created_at`,
      [username, email, hash, role]
    );
    const user = rows[0];

    const token = signToken({ id: user.id, role: user.role, username: user.username, email: user.email });

    return res.status(201).json({ message: 'Registro exitoso', user, token });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Duplicado: email o username' });
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ===== Login (email + contraseña)
const login = async (req, res) => {
  try {
    let { email, password } = req.body;
    email = (email || '').trim().toLowerCase();

    const { rows } = await pool.query(
      `SELECT id, username, email, password_hash, role
       FROM users
       WHERE email = $1`,
      [email]
    );
    if (!rows.length) return res.status(401).json({ message: 'Credenciales inválidas' });

    const u = rows[0];
    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) return res.status(401).json({ message: 'Credenciales inválidas' });

    const token = signToken({ id: u.id, role: u.role, username: u.username, email: u.email });

    return res.json({
      message: 'Login exitoso',
      user: { id: u.id, username: u.username, email: u.email, role: u.role },
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ===== Creación por ADMIN: admin/agent/usuario
const adminCreateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    let { username, email, password, role } = req.body;
    username = (username || '').trim().toLowerCase();
    email = (email || '').trim().toLowerCase();

    const exists = await pool.query(
      'SELECT 1 FROM users WHERE email=$1 OR username=$2',
      [email, username]
    );
    if (exists.rows.length) return res.status(409).json({ message: 'Email o username ya existen' });

    const hash = await bcrypt.hash(password, 10);

    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1,$2,$3,$4)
       RETURNING id, username, email, role, created_at`,
      [username, email, hash, role]
    );

    return res.status(201).json({ message: 'Usuario creado por admin', user: rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Duplicado: email o username' });
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ===== Listar usuarios (opcional ?role=admin|agent|usuario)
const listUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let sql = `SELECT id, username, email, role, created_at FROM users`;
    const params = [];
    if (role && ['admin', 'agent', 'usuario'].includes(role)) {
      sql += ` WHERE role = $1`;
      params.push(role);
    }
    sql += ` ORDER BY created_at DESC NULLS LAST, id DESC`;

    const { rows } = await pool.query(sql, params);
    return res.json({ users: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ===== Eliminar usuario por id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const num = Number(id);
    if (!num) return res.status(400).json({ message: 'ID inválido' });

    // Opcional: impedir borrarse a sí mismo
    // if (num === req.user.id) return res.status(400).json({ message: 'No puedes eliminarte a ti mismo' });

    await pool.query('DELETE FROM users WHERE id=$1', [num]);
    return res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, adminCreateUser, listUsers, deleteUser };
