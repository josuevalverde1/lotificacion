const express = require('express');
const { body } = require('express-validator');
const {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient
} = require('../controllers/clientController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all clients
router.get('/', authenticateToken, getAllClients);

// Get client by ID
router.get('/:id', authenticateToken, getClientById);

// Create client
router.post('/', [
  authenticateToken,
  body('name').notEmpty().withMessage('Name is required'),
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('document_type').optional().isIn(['dni', 'ruc', 'passport']).withMessage('Invalid document type'),
  body('document_number').optional().isString().withMessage('Document number must be a string'),
  body('address').optional().isString().withMessage('Address must be a string'),
  body('budget_min').optional().isFloat({ min: 0 }).withMessage('Budget min must be a positive number'),
  body('budget_max').optional().isFloat({ min: 0 }).withMessage('Budget max must be a positive number'),
  body('property_type').optional().isIn(['house', 'apartment', 'office', 'land']).withMessage('Invalid property type'),
  body('status').optional().isIn(['active', 'inactive', 'prospect', 'closed']).withMessage('Invalid status'),
  body('preferences').optional().isString().withMessage('Preferences must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], createClient);

// Update client
router.put('/:id', [
  authenticateToken,
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('document_type').optional().isIn(['dni', 'ruc', 'passport']).withMessage('Invalid document type'),
  body('document_number').optional().isString().withMessage('Document number must be a string'),
  body('address').optional().isString().withMessage('Address must be a string'),
  body('budget_min').optional().isFloat({ min: 0 }).withMessage('Budget min must be a positive number'),
  body('budget_max').optional().isFloat({ min: 0 }).withMessage('Budget max must be a positive number'),
  body('property_type').optional().isIn(['house', 'apartment', 'office', 'land']).withMessage('Invalid property type'),
  body('status').optional().isIn(['active', 'inactive', 'prospect', 'closed']).withMessage('Invalid status'),
  body('preferences').optional().isString().withMessage('Preferences must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], updateClient);

// Delete client (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteClient);

module.exports = router;