const express = require('express');
const multer = require('multer');
const path = require('path');
const { backupDatabase, restoreDatabase, getBackupList } = require('../controllers/backupController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Configure multer for restore uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../temp'));
  },
  filename: (req, file, cb) => {
    cb(null, 'restore-' + Date.now() + '.sql');
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/sql' || file.originalname.endsWith('.sql')) {
      cb(null, true);
    } else {
      cb(new Error('Only SQL files are allowed'), false);
    }
  }
});

// Create backup (admin only)
router.get('/backup', authenticateToken, authorizeRoles('admin'), backupDatabase);

// Restore database (admin only)
router.post('/restore', authenticateToken, authorizeRoles('admin'), upload.single('backupFile'), restoreDatabase);

// Get backup list (admin only)
router.get('/backups', authenticateToken, authorizeRoles('admin'), getBackupList);

module.exports = router;