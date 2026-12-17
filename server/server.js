/**
 * Server entry point for SkillBridge backend.
 */

const path = require('path');

// Load environment variables from server/.env
require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());

// Feature routes
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/users/users.routes'));
app.use('/api/skills', require('./modules/skills/skills.routes'));
app.use('/api/learning-requests', require('./modules/learningRequests/learningRequests.routes'));
app.use('/api/learning-sessions', require('./modules/learningSessions/learningSessions.routes'));
app.use('/api/feedback', require('./modules/feedback/feedback.routes'));
app.use('/api/complaints', require('./modules/complaints/complaints.routes'));
app.use('/api/admin', require('./modules/admin/admin.routes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ message: 'SkillBridge API is running' });
});

// Start server only after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(
                `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
            );
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
