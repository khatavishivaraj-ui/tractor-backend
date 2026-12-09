module.exports = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin')
        return res.status(403).json({ msg: 'Admins only. Log out and log in with the admin account.' });
    next();
};
