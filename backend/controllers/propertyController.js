const pool = require('../utils/db');
const { validationResult } = require('express-validator');

// Get all properties
const getAllProperties = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, array_agg(pi.image_path) as images
      FROM properties p
      LEFT JOIN property_images pi ON p.id = pi.property_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get property by ID
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT p.*, array_agg(pi.image_path) as images
      FROM properties p
      LEFT JOIN property_images pi ON p.id = pi.property_id
      WHERE p.id = $1
      GROUP BY p.id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create property
const createProperty = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      address,
      city,
      state,
      zip_code,
      property_type,
      price,
      bedrooms,
      bathrooms,
      area,
      status,
      latitude,
      longitude,
      features
    } = req.body;

    const result = await pool.query(
      `INSERT INTO properties
       (title, description, address, city, state, zip_code, property_type, type, price, bedrooms, bathrooms, area, status, latitude, longitude, features)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [title, description, address, city, state, zip_code, property_type, property_type, price, bedrooms || 0, bathrooms || 0, area, status || 'available', latitude, longitude, features]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update property
const updateProperty = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      title,
      description,
      address,
      city,
      state,
      zip_code,
      property_type,
      price,
      bedrooms,
      bathrooms,
      area,
      status,
      latitude,
      longitude,
      features
    } = req.body;

    const result = await pool.query(
      `UPDATE properties SET
       title = $1, description = $2, address = $3, city = $4, state = $5, zip_code = $6,
       property_type = $7, type = $8, price = $9, bedrooms = $10, bathrooms = $11, area = $12,
       status = $13, latitude = $14, longitude = $15, features = $16, updated_at = CURRENT_TIMESTAMP
       WHERE id = $17 RETURNING *`,
      [title, description, address, city, state, zip_code, property_type, property_type, price, bedrooms, bathrooms, area, status, latitude, longitude, features, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete property
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM properties WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
};