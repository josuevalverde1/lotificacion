const express = require('express');
const { body } = require('express-validator');
const {
  getAllLots,
  getLotById,
  createLot,
  updateLot,
  deleteLot
} = require('../controllers/lotController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all lots
router.get('/', authenticateToken, getAllLots);

// Get lot by ID
router.get('/:id', authenticateToken, getLotById);

// Create lot (admin only)
router.post('/', [
  authenticateToken,
  authorizeRoles('admin'),
  body('lot_number').notEmpty().withMessage('Lot number is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
], createLot);

// Update lot (admin only)
router.put('/:id', [
  authenticateToken,
  authorizeRoles('admin'),
  body('lot_number').optional().notEmpty().withMessage('Lot number cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
], updateLot);

// Delete lot (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteLot);

module.exports = router;