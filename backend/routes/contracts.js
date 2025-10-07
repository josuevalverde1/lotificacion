const express = require('express');
const { body } = require('express-validator');
const {
  getAllContracts,
  getContractById,
  createContract,
  updateContract,
  deleteContract
} = require('../controllers/contractController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all contracts
router.get('/', authenticateToken, getAllContracts);

// Get contract by ID
router.get('/:id', authenticateToken, getContractById);

// Create contract
router.post('/', [
  authenticateToken,
  body('property_id').isInt().withMessage('Valid property ID required'),
  body('client_id').isInt().withMessage('Valid client ID required'),
  body('contract_type').optional().isString().withMessage('Contract type must be a string'),
  body('start_date').isISO8601().withMessage('Valid start date required'),
  body('end_date').optional().isISO8601().withMessage('Valid end date required'),
  body('total_amount').optional().isFloat({ min: 0 }).withMessage('Total amount must be a positive number'),
  body('down_payment').optional().isFloat({ min: 0 }).withMessage('Down payment must be a positive number'),
  body('monthly_payment').optional().isFloat({ min: 0 }).withMessage('Monthly payment must be a positive number'),
  body('interest_rate').optional().isFloat({ min: 0, max: 100 }).withMessage('Interest rate must be between 0 and 100'),
  body('terms').optional().isString().withMessage('Terms must be a string'),
  body('documents').optional().isString().withMessage('Documents must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('status').optional().isIn(['active', 'completed', 'cancelled']).withMessage('Invalid status')
], createContract);

// Update contract
router.put('/:id', [
  authenticateToken,
  body('property_id').optional().isInt().withMessage('Valid property ID required'),
  body('client_id').optional().isInt().withMessage('Valid client ID required'),
  body('contract_type').optional().isString().withMessage('Contract type must be a string'),
  body('start_date').optional().isISO8601().withMessage('Valid start date required'),
  body('end_date').optional().isISO8601().withMessage('Valid end date required'),
  body('total_amount').optional().isFloat({ min: 0 }).withMessage('Total amount must be a positive number'),
  body('down_payment').optional().isFloat({ min: 0 }).withMessage('Down payment must be a positive number'),
  body('monthly_payment').optional().isFloat({ min: 0 }).withMessage('Monthly payment must be a positive number'),
  body('interest_rate').optional().isFloat({ min: 0, max: 100 }).withMessage('Interest rate must be between 0 and 100'),
  body('terms').optional().isString().withMessage('Terms must be a string'),
  body('documents').optional().isString().withMessage('Documents must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('status').optional().isIn(['active', 'completed', 'cancelled']).withMessage('Invalid status')
], updateContract);

// Delete contract (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteContract);

module.exports = router;