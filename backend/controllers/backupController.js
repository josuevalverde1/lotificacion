const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const backupDatabase = (req, res) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFileName = `backup-${timestamp}.sql`;
  const backupPath = path.join(__dirname, '../backups', backupFileName);

  // Ensure backups directory exists
  if (!fs.existsSync(path.join(__dirname, '../backups'))) {
    fs.mkdirSync(path.join(__dirname, '../backups'), { recursive: true });
  }

  const pgDumpCommand = `pg_dump -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f "${backupPath}"`;

  exec(pgDumpCommand, { env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD } }, (error, stdout, stderr) => {
    if (error) {
      console.error('Backup error:', error);
      return res.status(500).json({ message: 'Error creating backup' });
    }

    res.download(backupPath, backupFileName, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up file after download
      setTimeout(() => {
        fs.unlinkSync(backupPath);
      }, 60000); // Delete after 1 minute
    });
  });
};

const restoreDatabase = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No backup file provided' });
  }

  const backupPath = req.file.path;

  const pgRestoreCommand = `psql -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f "${backupPath}"`;

  exec(pgRestoreCommand, { env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD } }, (error, stdout, stderr) => {
    // Clean up uploaded file
    fs.unlinkSync(backupPath);

    if (error) {
      console.error('Restore error:', error);
      return res.status(500).json({ message: 'Error restoring database' });
    }

    res.json({ message: 'Database restored successfully' });
  });
};

const getBackupList = (req, res) => {
  const backupsDir = path.join(__dirname, '../backups');

  if (!fs.existsSync(backupsDir)) {
    return res.json([]);
  }

  const files = fs.readdirSync(backupsDir)
    .filter(file => file.endsWith('.sql'))
    .map(file => ({
      name: file,
      size: fs.statSync(path.join(backupsDir, file)).size,
      created: fs.statSync(path.join(backupsDir, file)).birthtime
    }))
    .sort((a, b) => b.created - a.created);

  res.json(files);
};

module.exports = {
  backupDatabase,
  restoreDatabase,
  getBackupList
};