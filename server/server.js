/**
 * Server entry point for SkillBridge backend.
 * Loads environment variables, connects to MongoDB,
 * configures Express middleware, mounts feature routes,
 * and starts the HTTP server on the configured PORT.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// Feature routes
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/users/users.routes'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'SkillBridge API is running' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
