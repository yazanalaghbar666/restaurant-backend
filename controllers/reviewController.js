const { Review, MenuItem } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.createReview = asyncHandler(async (req, res) => {
  const { menuItemId, rating, comment } = req.body;
  const item = await MenuItem.findByPk(menuItemId);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  const review = await Review.create({ MenuItemId: menuItemId, UserId: req.user.id, rating, comment });
  return res.status(201).json(review);
});

exports.listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.findAll({ where: { MenuItemId: req.params.itemId } });
  return res.json(reviews);
});
