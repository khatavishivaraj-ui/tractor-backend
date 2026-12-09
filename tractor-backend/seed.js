require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Products');

const items = [
    { name: 'Clutch Plate', category: 'parts', price: 2500, stock: 8, description: 'Clutch plate for New Holland tractors' },
    { name: 'Oil Filter', category: 'parts', price: 350, stock: 30, description: 'Engine oil filter' },
    { name: 'Air Filter', category: 'parts', price: 600, stock: 25, description: 'Air filter element' },
    { name: 'Fuel Filter', category: 'parts', price: 300, stock: 30, description: 'Fuel filter' },
    { name: 'Engine Oil 15W-40 (5 L)', category: 'oils', price: 1800, stock: 20, description: 'Premium engine oil' },
    { name: 'Hydraulic Oil (20 L)', category: 'oils', price: 3200, stock: 10, description: 'Hydraulic and transmission oil' },
    { name: 'Tractor Battery 12V 88Ah', category: 'battery', price: 7500, stock: 6, description: 'Long life battery' },
    { name: 'Tractor Battery 12V 100Ah', category: 'battery', price: 8800, stock: 5, description: 'Heavy duty battery' }
];

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        await Product.deleteMany({});
        await Product.insertMany(items);
        console.log('Products added:', items.length);
        process.exit();
    })
    .catch(err => { console.error(err.message); process.exit(1); });