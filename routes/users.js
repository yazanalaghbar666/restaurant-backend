const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const validate = require('../middleware/validate');
const userController = require('../controllers/userController');

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Get profile
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/me', auth, userController.getProfile);

/**
 * @openapi
 * /api/users/me:
 *   put:
 *     summary: Update profile
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/me', auth, validate(Joi.object({
  name: Joi.string().min(2),
  phone: Joi.string().allow('', null),
  address: Joi.string().allow('', null)
})), userController.updateProfile);

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: List users (admin)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/', auth, roles('Admin'), userController.listUsers);

module.exports = router;
