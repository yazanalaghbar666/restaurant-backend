const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const riderController = require('../controllers/riderController');

/**
 * @openapi
 * /api/riders/assign/{orderId}:
 *   post:
 *     summary: Assign rider to order
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/assign/:orderId', auth, roles('Manager', 'Admin'), validate(Joi.object({
  riderId: Joi.string().uuid().required()
})), riderController.assignRider);

/**
 * @openapi
 * /api/riders/{orderId}/location:
 *   put:
 *     summary: Update rider location
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/:orderId/location', auth, roles('Rider'), validate(Joi.object({
  currentLat: Joi.number().required(),
  currentLng: Joi.number().required(),
  status: Joi.string().valid('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'DELIVERED')
})), riderController.updateRiderLocation);

/**
 * @openapi
 * /api/riders/{orderId}/accept:
 *   post:
 *     summary: Accept assigned order
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/:orderId/accept', auth, roles('Rider'), riderController.acceptOrder);

/**
 * @openapi
 * /api/riders/{orderId}/deliver:
 *   post:
 *     summary: Mark order delivered
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/:orderId/deliver', auth, roles('Rider'), riderController.markDelivered);

/**
 * @openapi
 * /api/riders/{orderId}/cash:
 *   post:
 *     summary: Cash reconciliation
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/:orderId/cash', auth, roles('Rider'), validate(Joi.object({
  cashCollected: Joi.number().required()
})), riderController.cashReconciliation);

/**
 * @openapi
 * /api/riders/me:
 *   get:
 *     summary: List rider assignments
 *     tags: [Riders]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/me', auth, roles('Rider'), riderController.listRiderAssignments);

module.exports = router;
