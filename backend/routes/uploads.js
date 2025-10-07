const express = require('express');
const pool = require('../utils/db');
const { uploadPropertyImages, uploadContractDocuments } = require('../utils/multerConfig');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const path = require('path');

const router = express.Router();

// Upload property images
router.post('/properties/:propertyId/images', [
  authenticateToken,
  uploadPropertyImages.array('images', 10) // Allow up to 10 images
], async (req, res) => {
  try {
    const { propertyId } = req.params;

    // Check if property exists
    const property = await pool.query('SELECT id FROM properties WHERE id = $1', [propertyId]);
    if (property.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Save image paths to database
    const imageInserts = req.files.map(file => {
      return pool.query(
        'INSERT INTO property_images (property_id, image_path) VALUES ($1, $2)',
        [propertyId, file.filename]
      );
    });

    await Promise.all(imageInserts);

    res.status(201).json({
      message: 'Images uploaded successfully',
      files: req.files.map(file => ({
        filename: file.filename,
        path: file.path
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload contract documents
router.post('/contracts/:contractId/documents', [
  authenticateToken,
  uploadContractDocuments.array('documents', 5) // Allow up to 5 documents
], async (req, res) => {
  try {
    const { contractId } = req.params;

    // Check if contract exists
    const contract = await pool.query('SELECT id FROM contracts WHERE id = $1', [contractId]);
    if (contract.rows.length === 0) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    // Save document paths to database
    const documentInserts = req.files.map(file => {
      return pool.query(
        'INSERT INTO contract_documents (contract_id, document_path, document_type) VALUES ($1, $2, $3)',
        [contractId, file.filename, file.mimetype]
      );
    });

    await Promise.all(documentInserts);

    res.status(201).json({
      message: 'Documents uploaded successfully',
      files: req.files.map(file => ({
        filename: file.filename,
        path: file.path,
        type: file.mimetype
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Serve uploaded files
router.get('/files/:folder/:filename', authenticateToken, (req, res) => {
  const { folder, filename } = req.params;
  const allowedFolders = ['property-images', 'contract-documents'];

  if (!allowedFolders.includes(folder)) {
    return res.status(400).json({ message: 'Invalid folder' });
  }

  const filePath = path.join(__dirname, '../uploads', folder, filename);
  res.sendFile(filePath, (err) => {
    if (err) {
      res.status(404).json({ message: 'File not found' });
    }
  });
});

module.exports = router;