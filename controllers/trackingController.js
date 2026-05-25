const { Order, OrderStatusTimeline, RiderAssignment } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByPk(req.params.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const timeline = await OrderStatusTimeline.findAll({ where: { OrderId: order.id }, order: [['createdAt', 'ASC']] });
  const rider = await RiderAssignment.findOne({ where: { OrderId: order.id } });
  return res.json({ order, timeline, rider });
});
