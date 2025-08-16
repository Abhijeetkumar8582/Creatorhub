const router = require('express').Router();

router.get('/r', (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send('Missing url');
    let parsed;
    try { parsed = new URL(url); } catch (_) { return res.status(400).send('Invalid url'); }
    const allowedHosts = new Set(['www.youtube.com', 'youtube.com', 'youtu.be']);
    if (!allowedHosts.has(parsed.hostname)) return res.status(400).send('Only YouTube links allowed');
    res.redirect(url);
});

module.exports = router;


