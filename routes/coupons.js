const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const couponController = require('../controllers/couponController');

/**
 * @openapi
 * /api/coupons:
 *   post:
 *     summary: Create coupon
 *     tags: [Coupons]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', auth, roles('Manager', 'Admin'), validate(Joi.object({
  code: Joi.string().required(),
  type: Joi.string().valid('PERCENT', 'FLAT').required(),
  value: Joi.number().required(),
  minOrderAmount: Joi.number().default(0),
  isActive: Joi.boolean().default(true),
  expiresAt: Joi.date().allow(null)
})), couponController.createCoupon);

/**
 * @openapi
 * /api/coupons:
 *   get:
 *     summary: List coupons
 *     tags: [Coupons]
 */
router.get('/', couponController.listCoupons);

module.exports = router;
