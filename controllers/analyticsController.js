const { sequelize, Order, OrderItem, MenuItem, User, Inventory } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { Op } = require('sequelize');

const buildDateWhere = (startDate, endDate) => {
  if (!startDate && !endDate) return {};
  const start = startDate ? new Date(`${startDate}T00:00:00.000Z`) : new Date('1970-01-01T00:00:00.000Z');
  const end = endDate ? new Date(`${endDate}T23:59:59.999Z`) : new Date();
  return { createdAt: { [Op.between]: [start, end] } };
};

exports.managerStats = asyncHandler(async (req, res) => {
  const totalOrders = await Order.count();
  const totalUsers = await User.count();
  const totalRevenue = await Order.sum('total');

  const topItems = await OrderItem.findAll({
    attributes: ['MenuItemId', [sequelize.fn('SUM', sequelize.col('quantity')), 'qty']],
    group: ['MenuItemId'],
    order: [[sequelize.literal('qty'), 'DESC']],
    limit: 5,
    include: [{ model: MenuItem, attributes: ['name'] }]
  });

  return res.json({ totalOrders, totalUsers, totalRevenue: Number(totalRevenue || 0), topItems });
});

exports.salesSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const where = buildDateWhere(startDate, endDate);
  const summary = await Order.findAll({
    where: { ...where, status: { [Op.ne]: 'CANCELLED' } },
    attributes: [
      [sequelize.fn('COUNT', sequelize.col('id')), 'ordersCount'],
      [sequelize.fn('SUM', sequelize.col('total')), 'totalRevenue'],
      [sequelize.fn('AVG', sequelize.col('total')), 'avgOrderValue']
    ],
    raw: true
  });

  const row = summary[0] || {};
  return res.json({
    range: { startDate: startDate || null, endDate: endDate || null },
    ordersCount: Number(row.ordersCount || 0),
    totalRevenue: Number(row.totalRevenue || 0),
    avgOrderValue: Number(row.avgOrderValue || 0)
  });
});

exports.topSellingItems = asyncHandler(async (req, res) => {
  const { startDate, endDate, limit } = req.query;
  const where = buildDateWhere(startDate, endDate);
  const topItems = await OrderItem.findAll({
    attributes: ['MenuItemId', [sequelize.fn('SUM', sequelize.col('quantity')), 'qty']],
    include: [{
      model: MenuItem,
      attributes: ['name'],
      required: true
    }, {
      model: Order,
      attributes: [],
      where: { ...where, status: { [Op.ne]: 'CANCELLED' } },
      required: true
    }],
    group: ['MenuItemId', 'MenuItem.id'],
    order: [[sequelize.literal('qty'), 'DESC']],
    limit: Math.min(parseInt(limit || '5', 10), 50)
  });

  return res.json({
    range: { startDate: startDate || null, endDate: endDate || null },
    items: topItems
  });
});

exports.peakHours = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const where = buildDateWhere(startDate, endDate);
  const rows = await Order.findAll({
    where: { ...where, status: { [Op.ne]: 'CANCELLED' } },
    attributes: [
      [sequelize.fn('HOUR', sequelize.col('created_at')), 'hour'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'ordersCount'],
      [sequelize.fn('SUM', sequelize.col('total')), 'totalRevenue']
    ],
    group: [sequelize.fn('HOUR', sequelize.col('created_at'))],
    order: [[sequelize.literal('ordersCount'), 'DESC']],
    raw: true
  });

  return res.json({
    range: { startDate: startDate || null, endDate: endDate || null },
    hours: rows.map(r => ({
      hour: Number(r.hour),
      ordersCount: Number(r.ordersCount || 0),
      totalRevenue: Number(r.totalRevenue || 0)
    }))
  });
});

exports.cancelledOrders = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const where = buildDateWhere(startDate, endDate);
  const { rows, count } = await Order.findAndCountAll({
    where: { ...where, status: 'CANCELLED' },
    order: [['createdAt', 'DESC']]
  });

  return res.json({
    range: { startDate: startDate || null, endDate: endDate || null },
    cancelledCount: count,
    orders: rows
  });
});

exports.lowStockAlerts = asyncHandler(async (req, res) => {
  const items = await Inventory.findAll({
    where: sequelize.where(sequelize.col('current_stock'), Op.lte, sequelize.col('reorder_level')),
    order: [['current_stock', 'ASC']]
  });
  return res.json({ items });
});
