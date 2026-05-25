const router = require('express').Router();
const auth = require('../middleware/auth');
const trackingController = require('../controllers/trackingController');

/**
 * @openapi
 * /api/tracking/{orderId}:
 *   get:
 *     summary: Track order timeline and rider
 *     tags: [Tracking]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/:orderId', auth, trackingController.trackOrder);

module.exports = router;
