const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const menuController = require('../controllers/menuController');

/**
 * @openapi
 * /api/menu/categories:
 *   post:
 *     summary: Create category
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/categories', auth, roles('Manager', 'Admin'), validate(Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('', null)
})), menuController.createCategory);

/**
 * @openapi
 * /api/menu/categories:
 *   get:
 *     summary: List categories
 *     tags: [Menu]
 */
router.get('/categories', menuController.listCategories);

/**
 * @openapi
 * /api/menu/items:
 *   post:
 *     summary: Create menu item
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/items', auth, roles('Manager', 'Admin'), validate(Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('', null),
  basePrice: Joi.number().required(),
  isAvailable: Joi.boolean().default(true),
  MenuCategoryId: Joi.string().uuid().required()
})), menuController.createItem);

/**
 * @openapi
 * /api/menu/items:
 *   get:
 *     summary: List menu items
 *     tags: [Menu]
 */
router.get('/items', menuController.listItems);

/**
 * @openapi
 * /api/menu/items/{id}:
 *   put:
 *     summary: Update menu item
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/items/:id', auth, roles('Manager', 'Admin'), menuController.updateItem);

/**
 * @openapi
 * /api/menu/items/{id}:
 *   delete:
 *     summary: Delete menu item
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.delete('/items/:id', auth, roles('Manager', 'Admin'), menuController.deleteItem);

/**
 * @openapi
 * /api/menu/items/{itemId}/variants:
 *   post:
 *     summary: Add variant
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/items/:itemId/variants', auth, roles('Manager', 'Admin'), validate(Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required()
})), menuController.addVariant);

/**
 * @openapi
 * /api/menu/items/{itemId}/addons:
 *   post:
 *     summary: Add addon
 *     tags: [Menu]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/items/:itemId/addons', auth, roles('Manager', 'Admin'), validate(Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required()
})), menuController.addAddon);

/**
 * @openapi
 * /api/menu/items/{itemId}/variants:
 *   get:
 *     summary: List variants
 *     tags: [Menu]
 */
router.get('/items/:itemId/variants', menuController.listVariants);

/**
 * @openapi
 * /api/menu/items/{itemId}/addons:
 *   get:
 *     summary: List addons
 *     tags: [Menu]
 */
router.get('/items/:itemId/addons', menuController.listAddons);

module.exports = router;
