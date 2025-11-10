const pool = require('../utils/db');
const { validationResult } = require('express-validator');

// Get all lots
const getAllLots = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM lots ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};



// Get lot by ID
const getLotById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM lots WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lot not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create lot
const createLot = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lot_number, dimensions, price, status, project, latitude, longitude } = req.body;

    const result = await pool.query(
      'INSERT INTO lots (lot_number, dimensions, price, status, project, latitude, longitude) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [lot_number, dimensions, price, status || 'available', project, latitude, longitude]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update lot
const updateLot = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { lot_number, dimensions, price, status, project, latitude, longitude } = req.body;

    const result = await pool.query(
      'UPDATE lots SET lot_number = $1, dimensions = $2, price = $3, status = $4, project = $5, latitude = $6, longitude = $7, updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [lot_number, dimensions, price, status, project, latitude, longitude, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lot not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete lot
const deleteLot = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM lots WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lot not found' });
    }

    res.json({ message: 'Lot deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllLots,
  getLotById,
  createLot,
  updateLot,
  deleteLot
};