const router = require('express').Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const reviewController = require('../controllers/reviewController');

/**
 * @openapi
 * /api/reviews:
 *   post:
 *     summary: Create review
 *     tags: [Reviews]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', auth, validate(Joi.object({
  menuItemId: Joi.string().uuid().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow('', null)
})), reviewController.createReview);

/**
 * @openapi
 * /api/reviews/{itemId}:
 *   get:
 *     summary: List reviews for menu item
 *     tags: [Reviews]
 */
router.get('/:itemId', reviewController.listReviews);

module.exports = router;
