require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const mobile = process.argv[2];
if (!mobile) { console.log('Use: node makeadmin.js 9876543210'); process.exit(1); }

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const u = await User.findOneAndUpdate({ mobile: mobile }, { role: 'admin' }, { new: true });
        console.log(u ? u.name + ' is now admin' : 'No user found with that mobile number');
        process.exit();
    })
    .catch(err => { console.error(err.message); process.exit(1); });