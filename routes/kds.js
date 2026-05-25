const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const kdsController = require('../controllers/kdsController');

/**
 * @openapi
 * /api/kds/orders:
 *   get:
 *     summary: Kitchen Display orders
 *     tags: [KDS]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *         description: Filter by status
 */
router.get('/orders', auth, roles('Kitchen', 'Manager', 'Admin'), kdsController.listKitchenOrders);

/**
 * @openapi
 * /api/kds/orders/{id}/status:
 *   put:
 *     summary: Update KDS order status
 *     tags: [KDS]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/orders/:id/status', auth, roles('Kitchen', 'Manager', 'Admin'), validate(Joi.object({
  status: Joi.string().valid('NEW', 'PREPARING', 'READY', 'DISPATCHED').required(),
  note: Joi.string().allow('', null)
})), kdsController.updateKitchenStatus);

module.exports = router;
