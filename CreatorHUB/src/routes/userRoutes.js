const router = require('express').Router();
const User = require('../models/User');
const { authenticateJwt } = require('../middleware/auth');

// Get current user's account details
router.get('/me', authenticateJwt, async (req, res, next) => {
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
});

// Update plan details
router.put('/plan', authenticateJwt, async (req, res, next) => {
    try {
        const { name, price, period } = req.body;
        const user = await User.findByIdAndUpdate(req.user.id, { plan: { name, price, period } }, { new: true });
        res.json({ plan: user.plan });
    } catch (err) {
        next(err);
    }
});

module.exports = router;


