const router = require('express').Router();
const passport = require('passport');
const { register, login, me, logout, incrementStat, firebaseLogin } = require('../controllers/authController');
const { authenticateJwt } = require('../middleware/auth');

// Local auth
router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticateJwt, me);
router.post('/logout', authenticateJwt, logout);
router.post('/firebase', firebaseLogin);

// Activity/stat counters
router.post('/stats/:field/increment', authenticateJwt, incrementStat);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/auth/failed' }), (req, res) => {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('token', req.user.token, { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd, signed: true });
    res.redirect(process.env.CORS_ORIGIN || '/');
});

// Facebook OAuth
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/facebook/callback', passport.authenticate('facebook', { session: false, failureRedirect: '/auth/failed' }), (req, res) => {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('token', req.user.token, { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd, signed: true });
    res.redirect(process.env.CORS_ORIGIN || '/');
});

router.get('/failed', (req, res) => res.status(401).json({ message: 'OAuth failed' }));

module.exports = router;


