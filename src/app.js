
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.route');

const app = express();

app.use(cors());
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
