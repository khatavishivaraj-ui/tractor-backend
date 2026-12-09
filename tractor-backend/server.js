require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 20) {
    console.error('JWT_SECRET in .env is missing or too short (use 20+ random characters).');
    process.exit(1);
}

const app = express();
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: '50kb' }));

// Max 20 login/register attempts per 15 minutes from one device
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { msg: 'Too many attempts. Please try again after 15 minutes.' }
});

// Max 300 requests per 15 minutes for everything else
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: { msg: 'Too many requests. Please slow down.' }
});

app.get('/', (req, res) => res.send('Tractor API running'));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/products', apiLimiter, require('./routes/products'));
app.use('/api/orders', apiLimiter, require('./routes/orders'));
app.use('/api/messages', apiLimiter, require('./routes/messages'));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('DB connected'))
    .catch(err => console.error('DB error:', err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server on http://localhost:' + PORT));