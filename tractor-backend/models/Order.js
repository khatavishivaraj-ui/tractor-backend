const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNo: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, default: 'product' },
    items: [{ product: String, qty: Number, price: Number }],
    total: Number,
    paymentMethod: String,
    address: String,
    service: {
        tractorModel: String,
        regNo: String,
        problem: String,
        preferredDate: Date
    },
    note: String,
    status: { type: String, default: 'Order received' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);