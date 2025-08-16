const crypto = require('crypto');
const User = require('../models/User');

function randomSlug(length = 10) {
    return crypto.randomBytes(length).toString('base64url');
}

async function generateBBLink(req, res, next) {
    try {
        const { youtubeUrl } = req.body;
        if (!youtubeUrl) return res.status(400).json({ message: 'youtubeUrl is required' });

        let parsed;
        try { parsed = new URL(youtubeUrl); } catch (_) { return res.status(400).json({ message: 'Invalid URL' }); }

        const allowedHosts = new Set(['www.youtube.com', 'youtube.com', 'youtu.be']);
        if (!allowedHosts.has(parsed.hostname)) {
            return res.status(400).json({ message: 'Only YouTube links are allowed' });
        }

        const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
        const bblink = `${baseUrl}/r?url=${encodeURIComponent(youtubeUrl)}`;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { bbLinkGeneratedCount: 1, totalActions: 1 } },
            { new: true }
        );
        res.json({ bblink, stats: { bbLinkGeneratedCount: user.bbLinkGeneratedCount, totalActions: user.totalActions } });
    } catch (err) {
        next(err);
    }
}

async function downloadRoyaltyFreeMusic(req, res, next) {
    try {
        const { trackId } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { musicDownloadedCount: 1, totalActions: 1 } },
            { new: true }
        );
        res.json({ message: 'Download recorded', trackId, stats: { musicDownloadedCount: user.musicDownloadedCount, totalActions: user.totalActions } });
    } catch (err) {
        next(err);
    }
}

async function photoEditAction(req, res, next) {
    try {
        const { editType } = req.body; // e.g., crop, filter, resize
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { photoEditsCount: 1, totalActions: 1 } },
            { new: true }
        );
        res.json({ message: 'Photo edit recorded', editType, stats: { photoEditsCount: user.photoEditsCount, totalActions: user.totalActions } });
    } catch (err) {
        next(err);
    }
}

async function incrementIgTotal(req, res, next) {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { igTotal: 1, totalActions: 1 } },
            { new: true }
        );
        res.json({ stats: { igTotal: user.igTotal, totalActions: user.totalActions } });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    generateBBLink,
    downloadRoyaltyFreeMusic,
    photoEditAction,
    incrementIgTotal
};


