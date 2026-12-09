const router = require('express').Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Message = require('../models/Message');

// Customer sends a message
router.post('/', auth, async (req, res) => {
    try {
        const text = (req.body.text || '').trim();
        if (!text) return res.status(400).json({ msg: 'Write a message first' });
        if (text.length > 1000) return res.status(400).json({ msg: 'Message is too long (max 1000 characters)' });
        await Message.create({ user: req.user.id, text });
        res.json({ msg: 'Sent' });
    } catch (err) {
        console.error('Message error:', err);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// Admin reads all messages
router.get('/', auth, admin, async (req, res) => {
    try {
        res.json(await Message.find().populate('user', 'name mobile').sort({ createdAt: -1 }));
    } catch (err) {
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// Admin marks a message as read
router.patch('/:id/read', auth, admin, async (req, res) => {
    try {
        await Message.findByIdAndUpdate(req.params.id, { read: true });
        res.json({ msg: 'Done' });
    } catch (err) {
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

module.exports = router;