const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 10 },
  description: String,
  image: String
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);