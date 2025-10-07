const pool = require('../utils/db');
const { validationResult } = require('express-validator');

// Get all contracts
const getAllContracts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, p.address as property_address, cl.name as client_name
      FROM contracts c
      LEFT JOIN properties p ON c.property_id = p.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      ORDER BY c.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get contract by ID
const getContractById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT c.*, p.address as property_address, cl.name as client_name
      FROM contracts c
      LEFT JOIN properties p ON c.property_id = p.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      WHERE c.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create contract
const createContract = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      property_id,
      client_id,
      contract_type,
      start_date,
      end_date,
      total_amount,
      down_payment,
      monthly_payment,
      interest_rate,
      terms,
      documents,
      notes,
      status
    } = req.body;

    const result = await pool.query(
      `INSERT INTO contracts (
        property_id, client_id, contract_type, start_date, end_date,
        total_amount, down_payment, monthly_payment, interest_rate,
        terms, documents, notes, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
      [
        property_id, client_id, contract_type || 'sale', start_date, end_date,
        total_amount, down_payment, monthly_payment, interest_rate,
        terms, documents, notes, status || 'active'
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update contract
const updateContract = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      property_id,
      client_id,
      contract_type,
      start_date,
      end_date,
      total_amount,
      down_payment,
      monthly_payment,
      interest_rate,
      terms,
      documents,
      notes,
      status
    } = req.body;

    const result = await pool.query(
      `UPDATE contracts SET
        property_id = $1, client_id = $2, contract_type = $3, start_date = $4, end_date = $5,
        total_amount = $6, down_payment = $7, monthly_payment = $8, interest_rate = $9,
        terms = $10, documents = $11, notes = $12, status = $13, updated_at = CURRENT_TIMESTAMP
        WHERE id = $14 RETURNING *`,
      [
        property_id, client_id, contract_type, start_date, end_date,
        total_amount, down_payment, monthly_payment, interest_rate,
        terms, documents, notes, status, id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete contract
const deleteContract = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM contracts WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    res.json({ message: 'Contract deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllContracts,
  getContractById,
  createContract,
  updateContract,
  deleteContract
};