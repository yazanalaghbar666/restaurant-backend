const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const paymentController = require('../controllers/paymentController');

/**
 * @openapi
 * /api/payments/{orderId}:
 *   post:
 *     summary: Mock payment update
 *     tags: [Payments]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/:orderId', auth, validate(Joi.object({
  status: Joi.string().valid('PAID', 'FAILED').required()
})), paymentController.pay);

/**
 * @openapi
 * /api/payments/{orderId}:
 *   get:
 *     summary: Get payment by order
 *     tags: [Payments]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/:orderId', auth, paymentController.getPayment);

module.exports = router;
