const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const mobile = String(req.body.mobile || '').trim();
        const password = String(req.body.password || '');

        if (name.length < 2) return res.status(400).json({ msg: 'Enter your name' });
        if (!/^\d{10}$/.test(mobile)) return res.status(400).json({ msg: 'Enter a 10 digit mobile number' });
        if (password.length < 6) return res.status(400).json({ msg: 'Password must be at least 6 characters' });
        if (await User.findOne({ mobile })) return res.status(400).json({ msg: 'This mobile is already registered' });

        const hash = await bcrypt.hash(password, 10);
        await User.create({ name, mobile, password: hash });
        res.json({ msg: 'Registered' });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ msg: 'Server error. Please try again.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const mobile = String(req.body.mobile || '').trim();
        const password = String(req.body.password || '');
        const user = await User.findOne({ mobile });
        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(401).json({ msg: 'Wrong mobile or password' });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, name: user.name, role: user.role });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ msg: 'Server error. Please try again.' });
    }
});

module.exports = router;