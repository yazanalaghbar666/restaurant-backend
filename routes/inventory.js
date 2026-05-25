const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const inventoryController = require('../controllers/inventoryController');

/**
 * @openapi
 * /api/inventory:
 *   get:
 *     summary: List inventory
 *     tags: [Inventory]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/', auth, roles('Manager', 'Admin'), inventoryController.listInventory);

/**
 * @openapi
 * /api/inventory/{inventoryId}:
 *   put:
 *     summary: Update stock
 *     tags: [Inventory]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/:inventoryId', auth, roles('Manager', 'Admin'), validate(Joi.object({
  stock: Joi.number().integer().min(0).required()
})), inventoryController.updateStock);

module.exports = router;
