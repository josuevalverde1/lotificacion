const pool = require('../utils/db');
const { validationResult } = require('express-validator');

// Get all clients
const getAllClients = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get client by ID
const getClientById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create client
const createClient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      email,
      phone,
      document_type,
      document_number,
      address,
      budget_min,
      budget_max,
      property_type,
      status,
      preferences,
      notes
    } = req.body;

    const result = await pool.query(
      `INSERT INTO clients (
        name, email, phone, document_type, document_number, address,
        budget_min, budget_max, property_type, status, preferences, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [
        name, email, phone, document_type || 'dni', document_number, address,
        budget_min ? parseFloat(budget_min) : null,
        budget_max ? parseFloat(budget_max) : null,
        property_type || 'house', status || 'active', preferences, notes
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update client
const updateClient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      name,
      email,
      phone,
      document_type,
      document_number,
      address,
      budget_min,
      budget_max,
      property_type,
      status,
      preferences,
      notes
    } = req.body;

    const result = await pool.query(
      `UPDATE clients SET
        name = $1, email = $2, phone = $3, document_type = $4, document_number = $5,
        address = $6, budget_min = $7, budget_max = $8, property_type = $9,
        status = $10, preferences = $11, notes = $12, updated_at = CURRENT_TIMESTAMP
        WHERE id = $13 RETURNING *`,
      [
        name, email, phone, document_type, document_number, address,
        budget_min ? parseFloat(budget_min) : null,
        budget_max ? parseFloat(budget_max) : null,
        property_type, status, preferences, notes, id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete client
const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM clients WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient
};