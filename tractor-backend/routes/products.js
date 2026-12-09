const router = require('express').Router();
const Product = require('../models/Products');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// GET /api/products?category=parts&q=filter
router.get('/', async (req, res) => {
    try {
        const { category, q } = req.query;
        const filter = {};
        if (category) filter.category = category;
        if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        res.json(await Product.find(filter));
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
});


const CATEGORIES = ['parts', 'oils', 'battery'];

function clean(b) {
    const name = (b.name || '').trim();
    const price = Number(b.price);
    const stock = Number(b.stock);
    if (!name) return { error: 'Product name is required' };
    if (!CATEGORIES.includes(b.category)) return { error: 'Choose a valid category' };
    if (!(price >= 0)) return { error: 'Enter a valid price' };
    if (!(stock >= 0) || !Number.isInteger(stock)) return { error: 'Stock must be a whole number' };
    return { data: { name, category: b.category, price, stock, description: (b.description || '').trim(), image: (b.image || '').trim() } };
}

// ADMIN: add product
router.post('/', auth, admin, async (req, res) => {
    try {
        const c = clean(req.body);
        if (c.error) return res.status(400).json({ msg: c.error });
        res.json(await Product.create(c.data));
    } catch (err) {
        console.error('Add product error:', err);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// ADMIN: edit product
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const c = clean(req.body);
        if (c.error) return res.status(400).json({ msg: c.error });
        const p = await Product.findByIdAndUpdate(req.params.id, c.data, { new: true });
        if (!p) return res.status(404).json({ msg: 'Product not found' });
        res.json(p);
    } catch (err) {
        console.error('Edit product error:', err);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// ADMIN: delete product
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        const p = await Product.findByIdAndDelete(req.params.id);
        if (!p) return res.status(404).json({ msg: 'Product not found' });
        res.json({ msg: 'Deleted' });
    } catch (err) {
        console.error('Delete product error:', err);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});
module.exports = router;