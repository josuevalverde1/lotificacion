const express = require('express');
const { body } = require('express-validator');
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all properties
router.get('/', authenticateToken, getAllProperties);

// Get property by ID
router.get('/:id', authenticateToken, getPropertyById);

// Create property (admin only)
router.post('/', [
  authenticateToken,
  authorizeRoles('admin'),
  body('title').notEmpty().withMessage('Title is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('property_type').notEmpty().withMessage('Property type is required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
], createProperty);

// Update property (admin only)
router.put('/:id', [
  authenticateToken,
  authorizeRoles('admin'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('address').optional().notEmpty().withMessage('Address cannot be empty'),
  body('city').optional().notEmpty().withMessage('City cannot be empty'),
  body('property_type').optional().notEmpty().withMessage('Property type cannot be empty'),
  body('price').optional().isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
], updateProperty);

// Delete property (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteProperty);

module.exports = router;