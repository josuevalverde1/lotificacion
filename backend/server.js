const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

// Routes
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const clientRoutes = require('./routes/clients');
const appointmentRoutes = require('./routes/appointments');
const lotRoutes = require('./routes/lots');
const contractRoutes = require('./routes/contracts');
const uploadRoutes = require('./routes/uploads');
const backupRoutes = require('./routes/backup');

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/backup', backupRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to SIGPC Backend API' });
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

module.exports = app;