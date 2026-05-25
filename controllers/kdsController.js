const { Order, OrderItem, OrderStatusTimeline } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { Op } = require('sequelize');

exports.listKitchenOrders = asyncHandler(async (req, res) => {
  const status = req.query.status;
  const where = status ? { status } : { status: { [Op.in]: ['NEW', 'PREPARING', 'READY'] } };
  const orders = await Order.findAll({
    where,
    include: [OrderItem],
    order: [['createdAt', 'ASC']]
  });

  const now = Date.now();
  const enriched = orders.map(o => {
    const prepStartedAt = o.prepStartedAt ? new Date(o.prepStartedAt).getTime() : null;
    const prepCompletedAt = o.prepCompletedAt ? new Date(o.prepCompletedAt).getTime() : null;
    let prepDurationSeconds = null;
    if (prepStartedAt) {
      prepDurationSeconds = Math.floor(((prepCompletedAt || now) - prepStartedAt) / 1000);
    }
    return { ...o.toJSON(), prepDurationSeconds };
  });

  return res.json(enriched);
});

exports.updateKitchenStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findByPk(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  order.status = status;
  if (status === 'PREPARING') {
    order.prepStartedAt = order.prepStartedAt || new Date();
  }
  if (status === 'READY') {
    order.prepCompletedAt = order.prepCompletedAt || new Date();
    order.readyFlag = true;
  }
  if (status === 'DISPATCHED') {
    order.dispatchedAt = order.dispatchedAt || new Date();
    order.readyFlag = false;
  }
  if (status === 'NEW') {
    order.readyFlag = false;
  }

  await order.save();
  await OrderStatusTimeline.create({ OrderId: order.id, status, note: note || null });
  return res.json({ message: 'Status updated', order });
});
