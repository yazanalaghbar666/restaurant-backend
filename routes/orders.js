const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const orderController = require('../controllers/orderController');

/**
 * @openapi
 * /api/orders:
 *   post:
 *     summary: Create order from cart
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', auth, validate(Joi.object({
  couponCode: Joi.string().allow('', null),
  deliveryAddress: Joi.string().allow('', null),
  notes: Joi.string().allow('', null)
})), orderController.createOrder);

/**
 * @openapi
 * /api/orders:
 *   get:
 *     summary: List my orders
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/', auth, orderController.listOrders);

/**
 * @openapi
 * /api/orders/{id}/status:
 *   put:
 *     summary: Update order status
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/:id/status', auth, roles('Kitchen', 'Manager', 'Admin'), validate(Joi.object({
  status: Joi.string().valid('NEW', 'CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED').required(),
  note: Joi.string().allow('', null)
})), orderController.updateOrderStatus);

/**
 * @openapi
 * /api/orders/{id}/cancel:
 *   post:
 *     summary: Cancel order
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/:id/cancel', auth, orderController.cancelOrder);

/**
 * @openapi
 * /api/orders/{id}/timeline:
 *   get:
 *     summary: Get order timeline
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/:id/timeline', auth, orderController.getOrderTimeline);

module.exports = router;
