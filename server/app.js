const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json({
    limit: '200kb'
}));

// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        message: 'SkillSync API is running'
    });
});

// Existing Routes
app.use('/api', require('./routes/auth.routes'));
app.use('/api', require('./routes/skill.routes'));

// Resume Routes
app.use('/api/resume', require('./routes/resume.routes'));

app.use("/api/assessment", require("./routes/assessment.routes"));

// 404 Handler (Always Last)
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

module.exports = app;