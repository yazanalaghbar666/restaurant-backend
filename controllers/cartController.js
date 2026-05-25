const { Cart, CartItem, MenuItem, MenuVariant, MenuAddon } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const TAX_RATE = Number(process.env.TAX_RATE || 0.05);
const PACKING_FEE = Number(process.env.PACKING_FEE || 0);

const computeUnitPrice = async (menuItemId, variantName, addonNames) => {
  const item = await MenuItem.findByPk(menuItemId, { include: [MenuVariant, MenuAddon] });
  if (!item) return null;
  let price = Number(item.basePrice);
  if (variantName) {
    const variant = item.MenuVariants.find(v => v.name === variantName);
    if (variant) price = Number(variant.price);
  }
  if (addonNames) {
    const addons = addonNames.split(',').map(s => s.trim()).filter(Boolean);
    addons.forEach(name => {
      const addon = item.MenuAddons.find(a => a.name === name);
      if (addon) price += Number(addon.price);
    });
  }
  return price;
};

exports.getCart = asyncHandler(async (req, res) => {
  console.log('[DB] Cart.findOne by user', req.user.id);
  let cart = await Cart.findOne({ where: { UserId: req.user.id }, include: [{ model: CartItem, include: [MenuItem] }] });
  if (!cart) {
    console.log('[DB] Cart.create');
    cart = await Cart.create({ UserId: req.user.id });
  }
  const subtotal = cart.CartItems.reduce((sum, i) => sum + (Number(i.unitPrice) * i.quantity), 0);
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const packingFee = PACKING_FEE;
  const total = Number((subtotal + tax + packingFee).toFixed(2));
  return res.json({ cart, totals: { subtotal, tax, packingFee, total } });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { menuItemId, quantity, notes, variantName, addonNames } = req.body;
  console.log('[CART] Add item', menuItemId);
  console.log('[DB] Cart.findOne by user', req.user.id);
  let cart = await Cart.findOne({ where: { UserId: req.user.id } });
  if (!cart) {
    console.log('[DB] Cart.create');
    cart = await Cart.create({ UserId: req.user.id });
  }

  const unitPrice = await computeUnitPrice(menuItemId, variantName, addonNames);
  if (unitPrice === null) return res.status(404).json({ message: 'Menu item not found' });

  console.log('[DB] CartItem.create');
  const item = await CartItem.create({
    CartId: cart.id,
    MenuItemId: menuItemId,
    quantity,
    notes,
    variantName: variantName || null,
    addonNames: addonNames || null,
    unitPrice
  });

  console.log('[DB] CartItem.create result', item.id);
  return res.status(201).json(item);
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity, notes } = req.body;
  const item = await CartItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });
  await item.update({ quantity, notes });
  return res.json(item);
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  const item = await CartItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });
  await item.destroy();
  return res.json({ message: 'Removed' });
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ where: { UserId: req.user.id } });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });
  await CartItem.destroy({ where: { CartId: cart.id } });
  return res.json({ message: 'Cart cleared' });
});
