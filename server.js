const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve static files from root directory
app.use(express.static(__dirname));

// API endpoint to fetch student assessment data
app.get('/api/student', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'data.json');
        const data = fs.readFileSync(dataPath, 'utf8');
        const jsonData = JSON.parse(data);

        res.json(jsonData.student);
    } catch (error) {
        console.error('Error reading student data:', error);
        res.status(500).json({
            error: 'Failed to fetch student data',
            message: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════╗
║  Student Assessment Report Server             ║
║                                                ║
║  🚀 Server running on http://localhost:${PORT}  ║
║  📊 API endpoint: /api/student                 ║
║  ✅ Health check: /api/health                  ║
╚════════════════════════════════════════════════╝
  `);
});
