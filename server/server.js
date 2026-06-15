/* ===========================
   SPICE GARDEN - NODE.JS SERVER
   Express.js backend with MySQL
=========================== */

// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3000;

// =====================
// MIDDLEWARE
// =====================

// Security headers (Helmet.js)
app.use(helmet({
    contentSecurityPolicy: false  // Disabled for Google Maps iframe
}));

// CORS (Cross-Origin Resource Sharing)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Rate limiting to prevent abuse (100 requests per 15 minutes per IP)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 100,                   // 100 requests per window
    message: { success: false, message: 'Too many requests. Please try again later.' }
});
app.use('/api/', limiter);

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, '..', 'public')));

// =====================
// DATABASE CONNECTION
// =====================

// MySQL connection (AWS RDS)
const mysql = require('mysql2/promise');

let db;

async function connectDatabase() {
    try {
        db = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'spicegarden'
        });

        console.log('Connected to MySQL database successfully');

        // Create tables if they don't exist
        await db.execute(`
            CREATE TABLE IF NOT EXISTS reservations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                guests INT NOT NULL,
                date DATE NOT NULL,
                time VARCHAR(10) NOT NULL,
                requests TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.execute(`
            CREATE TABLE IF NOT EXISTS contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                subject VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Database tables ready');

    } catch (error) {
        console.error('Database connection failed:', error.message);
        console.log('Server will continue without database - form submissions will be logged to console only');
    }
}

// =====================
// API ROUTES
// =====================

// --- POST /api/reservations ---
// Handles reservation form submissions
app.post('/api/reservations', [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('phone').matches(/^[0-9+\s\-]{7,15}$/),
    body('guests').isInt({ min: 1, max: 20 }),
    body('date').isDate(),
    body('time').notEmpty(),
    body('requests').optional().trim().isLength({ max: 500 }).escape()
], async (req, res) => {
    try {
        // Check validation results
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Invalid form data. Please check your inputs.',
                errors: errors.array()
            });
        }

        const { name, email, phone, guests, date, time, requests } = req.body;

        // Log the reservation (always works, even without database)
        console.log('New Reservation:', { name, email, phone, guests, date, time, requests });

        // Save to database if connected
        if (db) {
            await db.execute(
                'INSERT INTO reservations (name, email, phone, guests, date, time, requests) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [name, email, phone, guests, date, time, requests || '']
            );
            console.log('Reservation saved to database');
        }

        // Send success response
        res.json({
            success: true,
            message: `Thank you ${name}! Your reservation for ${guests} guest(s) on ${date} at ${time} has been confirmed.`
        });

    } catch (error) {
        console.error('Reservation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again or call us directly.'
        });
    }
});

// --- POST /api/contact ---
// Handles contact form submissions
app.post('/api/contact', [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('subject').trim().isLength({ min: 3, max: 200 }).escape(),
    body('message').trim().isLength({ min: 10, max: 1000 }).escape()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Invalid form data. Please check your inputs.',
                errors: errors.array()
            });
        }

        const { name, email, subject, message } = req.body;

        console.log('New Contact Message:', { name, email, subject, message });

        if (db) {
            await db.execute(
                'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)',
                [name, email, subject, message]
            );
            console.log('Contact message saved to database');
        }

        res.json({
            success: true,
            message: `Thank you ${name}! We'll get back to you within 24 hours.`
        });

    } catch (error) {
        console.error('Contact error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again or email us directly.'
        });
    }
});

// --- GET /api/health ---
// Health check endpoint (useful for monitoring)
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: db ? 'connected' : 'disconnected'
    });
});

// =====================
// CATCH-ALL: Serve index.html for any unmatched route
// =====================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// =====================
// START SERVER
// =====================
async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
        console.log('');
        console.log('========================================');
        console.log('  Spice Garden Server is Running!');
        console.log(`  Local:   http://localhost:${PORT}`);
        console.log(`  API:     http://localhost:${PORT}/api/health`);
        console.log('========================================');
        console.log('');
    });
}

startServer();
