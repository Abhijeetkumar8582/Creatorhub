const router = require('express').Router();
const { authenticateJwt } = require('../middleware/auth');
const { generateBBLink, downloadRoyaltyFreeMusic, photoEditAction, incrementIgTotal } = require('../controllers/toolsController');

router.post('/bblink/generate', authenticateJwt, generateBBLink);
router.post('/music/download', authenticateJwt, downloadRoyaltyFreeMusic);
router.post('/photo/edit', authenticateJwt, photoEditAction);
router.post('/ig/increment', authenticateJwt, incrementIgTotal);

module.exports = router;


