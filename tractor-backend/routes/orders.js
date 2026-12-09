const router = require('express').Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Order = require('../models/Order');
const Product = require('../models/Products');

const STATUSES = ['Order received', 'Tractor in garage', 'Work in progress', 'Ready for pickup'];

const SERVICE_TYPES = [
  'Oil change', 'Clutch plate work', 'Engine work', 'Hydraulic work',
  'Turbo work', 'Power steering work', 'Gearbox work',
  'Full engine work', 'Full modification work'
];

// Place a product order (logged-in customers)
router.post('/', auth, async (req, res) => {
  const reserved = []; // stock taken so far, so we can give it back if something fails
  try {
    const cart = Array.isArray(req.body.items) ? req.body.items : [];
    const method = req.body.paymentMethod;
    const address = (req.body.address || '').trim();

    if (!cart.length) return res.status(400).json({ msg: 'Your cart is empty' });
    if (cart.length > 50) return res.status(400).json({ msg: 'Too many items' });
    if (!['cod', 'garage'].includes(method)) return res.status(400).json({ msg: 'Choose a payment option' });
    if (method === 'cod' && address.length < 10) return res.status(400).json({ msg: 'Enter your full delivery address' });

    const items = [];
    let total = 0;

    for (const c of cart) {
      const qty = Number(c.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 100) throw new Error('Invalid quantity');

      // Take stock only if enough is left (the price comes from the database, not the browser)
      const p = await Product.findOneAndUpdate(
        { _id: c._id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!p) {
        const exists = await Product.findById(c._id);
        throw new Error(exists ? 'Not enough stock for ' + exists.name : 'A product in your cart no longer exists');
      }
      reserved.push({ id: p._id, qty });
      items.push({ product: p.name, qty, price: p.price });
      total += p.price * qty;
    }

    const count = await Order.countDocuments();
    const order = await Order.create({
      user: req.user.id,
      type: 'product',
      orderNo: `SG-${1024 + count}`,
      items,
      total,
      paymentMethod: method,
      address: method === 'cod' ? address : ''
    });
    res.json({ orderNo: order.orderNo, total: order.total, status: order.status });
  } catch (err) {
    // Give the stock back
    for (const r of reserved) await Product.findByIdAndUpdate(r.id, { $inc: { stock: r.qty } }).catch(() => { });
    console.error('Place order error:', err.message);
    res.status(400).json({ msg: err.message });
  }
});

// Track an order by number
router.get('/track/:orderNo', async (req, res) => {
  try {
    const order = await Order.findOne({ orderNo: req.params.orderNo });
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    res.json({ status: order.status });
  } catch (err) {
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// My orders
router.get('/mine', auth, async (req, res) => {
  try {
    res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// ADMIN: all orders
router.get('/all', auth, admin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name mobile').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('Admin list error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// ADMIN: change status
router.patch('/:id/status', auth, admin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ msg: 'Invalid status' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    res.json({ status: order.status });
  } catch (err) {
    console.error('Admin status error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Book a service (logged-in customers)
router.post('/service', auth, async (req, res) => {
  try {
    const { tractorModel, regNo, problem, preferredDate } = req.body;
    const types = (Array.isArray(req.body.serviceTypes) ? req.body.serviceTypes : [])
      .filter(t => SERVICE_TYPES.includes(t));

    if (!tractorModel)
      return res.status(400).json({ msg: 'Tractor model is required' });
    if (!types.length && !(problem || '').trim())
      return res.status(400).json({ msg: 'Select a service or describe the problem' });

    const count = await Order.countDocuments();
    const order = await Order.create({
      user: req.user.id,
      type: 'service',
      orderNo: `SG-${1024 + count}`,
      items: [],
      total: 0,
      service: {
        tractorModel: tractorModel.trim(),
        regNo: (regNo || '').trim().toUpperCase(),
        serviceTypes: types,
        problem: (problem || '').trim(),
        preferredDate: preferredDate ? new Date(preferredDate) : undefined
      }
    });
    res.json({ orderNo: order.orderNo, status: order.status });
  } catch (err) {
    console.error('Service booking error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;