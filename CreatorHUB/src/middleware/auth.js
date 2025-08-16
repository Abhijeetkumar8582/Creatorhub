const jwt = require('jsonwebtoken');

function authenticateJwt(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        let token = null;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if (req.signedCookies && req.signedCookies.token) {
            token = req.signedCookies.token;
        }

        if (!token) return res.status(401).json({ message: 'Unauthorized' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');
        req.user = { id: decoded.sub };
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

module.exports = { authenticateJwt };


