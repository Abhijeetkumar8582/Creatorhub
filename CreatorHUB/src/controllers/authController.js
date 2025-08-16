const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { admin } = require('../config/firebase');

function signToken(userId) {
    const secret = process.env.JWT_SECRET || 'change_this_secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    return jwt.sign({ sub: userId }, secret, { expiresIn });
}

function setAuthCookie(res, token) {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('token', token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        signed: true,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
}

async function register(req, res, next) {
    try {
        const { name, email, phone, password, plan } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(409).json({ message: 'Email already in use' });
        const user = await User.create({ name, email, phone, password, plan });
        const token = signToken(user.id);
        setAuthCookie(res, token);
        res.status(201).json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                plan: user.plan
            },
            token
        });
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
        const token = signToken(user.id);
        setAuthCookie(res, token);
        res.json({ token });
    } catch (err) {
        next(err);
    }
}

async function me(req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            plan: user.plan,
            stats: {
                totalActions: user.totalActions,
                igTotal: user.igTotal,
                musicDownloadedCount: user.musicDownloadedCount,
                bbLinkGeneratedCount: user.bbLinkGeneratedCount,
                photoEditsCount: user.photoEditsCount
            }
        });
    } catch (err) {
        next(err);
    }
}

async function logout(req, res) {
    res.clearCookie('token');
    res.json({ message: 'Logged out' });
}

// Simple activity update endpoints
async function incrementStat(req, res, next) {
    try {
        const { field } = req.params; // expects field key
        const allowed = new Set(['totalActions', 'igTotal', 'musicDownloadedCount', 'bbLinkGeneratedCount', 'photoEditsCount']);
        if (!allowed.has(field)) return res.status(400).json({ message: 'Invalid field' });
        const update = { $inc: { [field]: 1 } };
        const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
        return res.json({
            stats: {
                totalActions: user.totalActions,
                igTotal: user.igTotal,
                musicDownloadedCount: user.musicDownloadedCount,
                bbLinkGeneratedCount: user.bbLinkGeneratedCount,
                photoEditsCount: user.photoEditsCount
            }
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { register, login, me, logout, incrementStat, signToken, setAuthCookie };

async function firebaseLogin(req, res, next) {
    try {
        const { idToken } = req.body;
        if (!idToken) return res.status(400).json({ message: 'Missing idToken' });

        const decoded = await admin.auth().verifyIdToken(idToken);
        const email = decoded.email;
        const name = decoded.name || decoded.displayName || 'Firebase User';
        const uid = decoded.uid || decoded.user_id;

        if (!email) return res.status(400).json({ message: 'Email not present in token' });

        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                name,
                email,
                password: undefined,
                providers: [{ provider: 'firebase', providerId: uid }]
            });
        } else if (!user.providers.some(p => p.provider === 'firebase')) {
            user.providers.push({ provider: 'firebase', providerId: uid });
            await user.save();
        }

        const token = signToken(user.id);
        setAuthCookie(res, token);
        res.json({ token });
    } catch (err) {
        next(err);
    }
}

module.exports.firebaseLogin = firebaseLogin;


