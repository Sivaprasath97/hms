// The Express application. Used by server.js locally and directly by Vercel (serverless).
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// Make sure MongoDB is connected before any API request (connection is reused between requests)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({ message: 'Database unavailable: ' + err.message });
  }
});

// API routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));

// Serve the frontend locally (http://localhost:5000 opens the login page).
// On Vercel this is ignored; the build step copies the frontend into public/ instead.
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
