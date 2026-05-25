const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const cartController = require('../controllers/cartController');

/**
 * @openapi
 * /api/cart:
 *   get:
 *     summary: Get cart
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/', auth, cartController.getCart);

/**
 * @openapi
 * /api/cart/items:
 *   post:
 *     summary: Add item to cart
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/items', auth, validate(Joi.object({
  menuItemId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).default(1),
  notes: Joi.string().allow('', null),
  variantName: Joi.string().allow('', null),
  addonNames: Joi.string().allow('', null)
})), cartController.addToCart);

/**
 * @openapi
 * /api/cart/items/{id}:
 *   put:
 *     summary: Update cart item
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/items/:id', auth, validate(Joi.object({
  quantity: Joi.number().integer().min(1).required(),
  notes: Joi.string().allow('', null)
})), cartController.updateCartItem);

/**
 * @openapi
 * /api/cart/items/{id}:
 *   delete:
 *     summary: Remove cart item
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 */
router.delete('/items/:id', auth, cartController.removeCartItem);

/**
 * @openapi
 * /api/cart/clear:
 *   delete:
 *     summary: Clear cart
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 */
router.delete('/clear', auth, cartController.clearCart);

module.exports = router;
