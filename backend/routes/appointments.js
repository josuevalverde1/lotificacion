const express = require('express');
const { body } = require('express-validator');
const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment
} = require('../controllers/appointmentController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all appointments
router.get('/', authenticateToken, getAllAppointments);

// Get appointment by ID
router.get('/:id', authenticateToken, getAppointmentById);

// Create appointment
router.post('/', [
  authenticateToken,
  body('property_id').optional().isInt().withMessage('Valid property ID required'),
  body('client_id').isInt().withMessage('Valid client ID required'),
  body('agent_id').optional().isInt().withMessage('Valid agent ID required'),
  body('appointment_type').optional().isString().withMessage('Appointment type must be a string'),
  body('appointment_date').isISO8601().withMessage('Valid date required'),
  body('appointment_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format required (HH:MM)'),
  body('duration').optional().isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('location').optional().isString().withMessage('Location must be a string'),
  body('feedback').optional().isString().withMessage('Feedback must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('visit_latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('visit_longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('status').optional().isIn(['scheduled', 'completed', 'cancelled']).withMessage('Invalid status')
], createAppointment);

// Update appointment
router.put('/:id', [
  authenticateToken,
  body('property_id').optional().isInt().withMessage('Valid property ID required'),
  body('client_id').optional().isInt().withMessage('Valid client ID required'),
  body('agent_id').optional().isInt().withMessage('Valid agent ID required'),
  body('appointment_type').optional().isString().withMessage('Appointment type must be a string'),
  body('appointment_date').optional().isISO8601().withMessage('Valid date required'),
  body('appointment_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format required (HH:MM)'),
  body('duration').optional().isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('location').optional().isString().withMessage('Location must be a string'),
  body('feedback').optional().isString().withMessage('Feedback must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('visit_latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('visit_longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('status').optional().isIn(['scheduled', 'completed', 'cancelled']).withMessage('Invalid status')
], updateAppointment);

// Delete appointment
router.delete('/:id', authenticateToken, deleteAppointment);

module.exports = router;