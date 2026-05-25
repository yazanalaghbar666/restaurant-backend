const { RiderAssignment, Order, OrderItem, OrderStatusTimeline, User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.assignRider = asyncHandler(async (req, res) => {
  const { riderId } = req.body;
  const order = await Order.findByPk(req.params.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const rider = await User.findByPk(riderId);
  if (!rider || rider.role !== 'Rider') return res.status(400).json({ message: 'Invalid rider' });

  const assignment = await RiderAssignment.create({ OrderId: order.id, riderId, status: 'ASSIGNED' });
  order.status = 'DISPATCHED';
  await order.save();
  await OrderStatusTimeline.create({ OrderId: order.id, status: 'DISPATCHED', note: 'Rider assigned' });

  return res.json({ message: 'Rider assigned', assignment });
});

exports.updateRiderLocation = asyncHandler(async (req, res) => {
  const assignment = await RiderAssignment.findOne({ where: { OrderId: req.params.orderId, riderId: req.user.id } });
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  assignment.currentLat = req.body.currentLat;
  assignment.currentLng = req.body.currentLng;
  assignment.status = req.body.status || assignment.status;
  await assignment.save();

  return res.json(assignment);
});

exports.listRiderAssignments = asyncHandler(async (req, res) => {
  const assignments = await RiderAssignment.findAll({ where: { riderId: req.user.id }, include: [{ model: Order, include: [OrderItem] }] });
  return res.json(assignments);
});

exports.acceptOrder = asyncHandler(async (req, res) => {
  const assignment = await RiderAssignment.findOne({ where: { OrderId: req.params.orderId, riderId: req.user.id } });
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  assignment.status = 'ACCEPTED';
  assignment.acceptedAt = new Date();
  await assignment.save();

  const order = await Order.findByPk(req.params.orderId);
  if (order && order.status !== 'DISPATCHED') {
    order.status = 'DISPATCHED';
    await order.save();
    await OrderStatusTimeline.create({ OrderId: order.id, status: 'DISPATCHED', note: 'Rider accepted' });
  }
  return res.json({ message: 'Order accepted', assignment });
});

exports.markDelivered = asyncHandler(async (req, res) => {
  const assignment = await RiderAssignment.findOne({ where: { OrderId: req.params.orderId, riderId: req.user.id } });
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  assignment.status = 'DELIVERED';
  assignment.deliveredAt = new Date();
  await assignment.save();

  const order = await Order.findByPk(req.params.orderId);
  if (order) {
    order.status = 'DELIVERED';
    order.readyFlag = false;
    await order.save();
    await OrderStatusTimeline.create({ OrderId: order.id, status: 'DELIVERED', note: 'Delivered by rider' });
  }
  return res.json({ message: 'Delivered', assignment });
});

exports.cashReconciliation = asyncHandler(async (req, res) => {
  const { cashCollected } = req.body;
  const assignment = await RiderAssignment.findOne({ where: { OrderId: req.params.orderId, riderId: req.user.id } });
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  assignment.cashCollected = cashCollected;
  assignment.cashReconciledAt = new Date();
  await assignment.save();
  return res.json({ message: 'Cash reconciled', assignment });
});
