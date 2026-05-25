const { v4: uuidv4 } = require('uuid');
const { sequelize, Cart, CartItem, MenuItem, Order, OrderItem, OrderStatusTimeline, Inventory, ItemIngredient, StockMovement, Coupon, Payment } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const TAX_RATE = Number(process.env.TAX_RATE || 0.05);
const PACKING_FEE = Number(process.env.PACKING_FEE || 0);

const calcTotals = (items, coupon) => {
  const subtotal = items.reduce((sum, i) => sum + (Number(i.unitPrice) * i.quantity), 0);
  let discount = 0;
  if (coupon) {
    if (coupon.type === 'PERCENT') discount = (subtotal * Number(coupon.value)) / 100;
    if (coupon.type === 'FLAT') discount = Number(coupon.value);
    if (discount > subtotal) discount = subtotal;
  }
  const tax = Number(((subtotal - discount) * TAX_RATE).toFixed(2));
  const packingFee = PACKING_FEE;
  const total = Number((subtotal - discount + tax + packingFee).toFixed(2));
  return { subtotal, discount, tax, packingFee, total };
};

exports.createOrder = asyncHandler(async (req, res) => {
  const { couponCode, deliveryAddress, notes } = req.body;
  console.log('[ORDER] Create order', req.user.id);

  console.log('[DB] Cart.findOne by user', req.user.id);
  const cart = await Cart.findOne({ where: { UserId: req.user.id } });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  console.log('[DB] CartItem.findAll');
  const cartItems = await CartItem.findAll({ where: { CartId: cart.id }, include: [MenuItem] });
  if (!cartItems.length) return res.status(400).json({ message: 'Cart is empty' });

  const coupon = couponCode ? await Coupon.findOne({ where: { code: couponCode, isActive: true } }) : null;
  if (coupon && coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return res.status(400).json({ message: 'Coupon expired' });
  }
  if (coupon && coupon.minOrderAmount > 0) {
    const subtotal = cartItems.reduce((sum, i) => sum + (Number(i.unitPrice) * i.quantity), 0);
    if (subtotal < Number(coupon.minOrderAmount)) return res.status(400).json({ message: 'Coupon minimum order not met' });
  }

  const totals = calcTotals(cartItems, coupon);

  const result = await sequelize.transaction(async (t) => {
    const order = await Order.create({
      UserId: req.user.id,
      orderNumber: uuidv4().slice(0, 8).toUpperCase(),
      status: 'NEW',
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      packingFee: totals.packingFee,
      total: totals.total,
      deliveryAddress,
      notes,
      CouponId: coupon ? coupon.id : null
    }, { transaction: t });
    console.log('[DB] Order.create result', order.id);

    for (const ci of cartItems) {
      await OrderItem.create({
        OrderId: order.id,
        MenuItemId: ci.MenuItemId,
        quantity: ci.quantity,
        price: ci.unitPrice,
        variantName: ci.variantName,
        addonNames: ci.addonNames
      }, { transaction: t });

      const recipe = await ItemIngredient.findAll({ where: { MenuItemId: ci.MenuItemId }, transaction: t, lock: t.LOCK.UPDATE });
      for (const ri of recipe) {
        const inventory = await Inventory.findByPk(ri.InventoryId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!inventory) continue;
        const needed = Number(ri.quantity) * ci.quantity;
        if (Number(inventory.currentStock) < needed) {
          const err = new Error(`Insufficient inventory for ${inventory.name}`);
          err.status = 400;
          throw err;
        }
        inventory.currentStock = Number(inventory.currentStock) - needed;
        await inventory.save({ transaction: t });
        await StockMovement.create({
          InventoryId: inventory.id,
          OrderId: order.id,
          movementType: 'OUT',
          quantity: needed,
          note: `Order ${order.orderNumber}`
        }, { transaction: t });
      }
    }

    await OrderStatusTimeline.create({ OrderId: order.id, status: 'NEW', note: 'Order created' }, { transaction: t });
    await Payment.create({ OrderId: order.id, method: 'MOCK', amount: totals.total, status: 'INITIATED' }, { transaction: t });
    await CartItem.destroy({ where: { CartId: cart.id }, transaction: t });

    return order;
  });

  console.log('[DB] Order.findByPk', result.id);
  const fullOrder = await Order.findByPk(result.id, { include: [OrderItem, Payment] });
  return res.status(201).json({ message: 'Order created', order: fullOrder });
});

exports.listOrders = asyncHandler(async (req, res) => {
  const getPagination = require('../utils/pagination');
  const { page, limit, offset, sortBy, sortOrder } = getPagination(req.query);
  const where = { UserId: req.user.id };
  if (req.query.status) where.status = req.query.status;
  const { rows, count } = await Order.findAndCountAll({
    where,
    include: [OrderItem],
    limit,
    offset,
    order: [[sortBy, sortOrder]]
  });
  return res.json({ page, limit, total: count, items: rows });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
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

  if (status === 'DELIVERED') {
    const { User } = require('../models');
    const user = await User.findByPk(order.UserId);
    if (user) {
      user.loyaltyPoints += Math.floor(Number(order.total));
      await user.save();
    }
  }

  return res.json({ message: 'Status updated', order });
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByPk(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status === 'DELIVERED') return res.status(400).json({ message: 'Cannot cancel delivered order' });
  order.status = 'CANCELLED';
  await order.save();
  await OrderStatusTimeline.create({ OrderId: order.id, status: 'CANCELLED', note: 'Cancelled by user' });
  return res.json({ message: 'Order cancelled' });
});

exports.getOrderTimeline = asyncHandler(async (req, res) => {
  const timeline = await OrderStatusTimeline.findAll({ where: { OrderId: req.params.id }, order: [['createdAt', 'ASC']] });
  return res.json(timeline);
});
