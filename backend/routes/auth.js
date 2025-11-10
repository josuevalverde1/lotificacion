// routes/auth.routes.js
const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  adminCreateUser,
  listUsers,
  deleteUser,
} = require('../controllers/authController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

/** Registro público -> SIEMPRE crea 'usuario' */
router.post(
  '/register',
  [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  register
);

/** Login (cualquier usuario) */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  login
);

/** ADMIN crea usuarios con rol específico (admin/agent/usuario) */
router.post(
  '/admin/users',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'agent', 'usuario']).withMessage('Role must be admin, agent, or usuario'),
  ],
  adminCreateUser
);

/** ADMIN: listar usuarios (opcional filtro ?role=admin|agent|usuario) */
router.get(
  '/admin/users',
  authenticateToken,
  authorizeRoles('admin'),
  listUsers
);

/** ADMIN: eliminar usuario por id */
router.delete(
  '/admin/users/:id',
  authenticateToken,
  authorizeRoles('admin'),
  deleteUser
);

module.exports = router;
