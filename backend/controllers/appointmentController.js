const pool = require('../utils/db');
const { validationResult } = require('express-validator');

// Get all appointments
const getAllAppointments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, p.address as property_address, c.name as client_name, u.username as agent_name
      FROM appointments a
      LEFT JOIN properties p ON a.property_id = p.id
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN users u ON a.agent_id = u.id
      ORDER BY a.appointment_date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get appointment by ID
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT a.*, p.address as property_address, c.name as client_name, u.username as agent_name
      FROM appointments a
      LEFT JOIN properties p ON a.property_id = p.id
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN users u ON a.agent_id = u.id
      WHERE a.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create appointment
const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      property_id,
      client_id,
      agent_id,
      appointment_type,
      appointment_date,
      appointment_time,
      duration,
      location,
      feedback,
      notes,
      visit_latitude,
      visit_longitude,
      status
    } = req.body;

    const result = await pool.query(
      `INSERT INTO appointments (
        property_id, client_id, agent_id, appointment_type, appointment_date,
        appointment_time, duration, location, feedback, notes,
        visit_latitude, visit_longitude, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
      [
        property_id, client_id, agent_id, appointment_type || 'viewing', appointment_date,
        appointment_time, duration || 60, location, feedback, notes,
        visit_latitude, visit_longitude, status || 'scheduled'
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update appointment
const updateAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      property_id,
      client_id,
      agent_id,
      appointment_type,
      appointment_date,
      appointment_time,
      duration,
      location,
      feedback,
      notes,
      visit_latitude,
      visit_longitude,
      status
    } = req.body;

    const result = await pool.query(
      `UPDATE appointments SET
        property_id = $1, client_id = $2, agent_id = $3, appointment_type = $4, appointment_date = $5,
        appointment_time = $6, duration = $7, location = $8, feedback = $9, notes = $10,
        visit_latitude = $11, visit_longitude = $12, status = $13, updated_at = CURRENT_TIMESTAMP
        WHERE id = $14 RETURNING *`,
      [
        property_id, client_id, agent_id, appointment_type, appointment_date,
        appointment_time, duration, location, feedback, notes,
        visit_latitude, visit_longitude, status, id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete appointment
const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM appointments WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment
};