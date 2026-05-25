const { Payment, Order, OrderStatusTimeline } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.pay = asyncHandler(async (req, res) => {
  const { status } = req.body; // PAID or FAILED
  const payment = await Payment.findOne({ where: { OrderId: req.params.orderId } });
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  payment.status = status;
  payment.transactionRef = `MOCK-${Date.now()}`;
  await payment.save();

  if (status === 'PAID') {
    const order = await Order.findByPk(req.params.orderId);
    if (order) {
      order.status = 'CONFIRMED';
      await order.save();
      await OrderStatusTimeline.create({ OrderId: order.id, status: 'CONFIRMED', note: 'Payment successful' });
    }
  }

  return res.json({ message: 'Payment updated', payment });
});

exports.getPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ where: { OrderId: req.params.orderId } });
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  return res.json(payment);
});
