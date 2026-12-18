
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.route');

const app = express();

const defaultClientOrigins = [
    'http://localhost:8100',
    'http://127.0.0.1:8100',
    'http://localhost:4200',
    'http://127.0.0.1:4200',
    'capacitor://localhost',
    'http://localhost',
];
const configuredClientOrigins = (process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const allowedClientOrigins = new Set([...defaultClientOrigins, ...configuredClientOrigins]);

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || allowedClientOrigins.has(origin));
    },
    credentials: true,
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Cool Fashion API is running'
    });
});

app.use('/api/auth', authRoutes);

// Important
module.exports = app;
