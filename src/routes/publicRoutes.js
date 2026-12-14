const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');
const publicValidator = require('../validators/publicValidator');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/uploadMiddleware');
const { verifyToken, optionalAuth, isPublic } = require('../middlewares/authMiddleware');

// Read-only transparency endpoints: readable without login. A valid token is
// accepted, an invalid or expired one is treated as anonymous.
router.get('/sppg_list', optionalAuth, publicController.getSppgList);
router.get('/dashboard/reviews', optionalAuth, publicController.getDashboardReviews);
router.get('/dashboard/sppg_reports', optionalAuth, publicController.getDashboardSppgReports);
router.get('/dashboard/sppg_reports/:id_daily_report',
    optionalAuth,
    publicValidator.getDetailReport,
    validate,
    publicController.getDetailSppgReport
);

// Everything below requires a logged-in PUBLIC (warga) account.
router.use(
    verifyToken, 
    isPublic
);

router.get('/profile', publicController.getProfile);
router.post('/reviews', 
    upload.array('attachments', 2),
    publicValidator.createReview, 
    validate, 
    publicController.createReview
);

module.exports = router;
