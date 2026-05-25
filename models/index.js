const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  phone: { type: DataTypes.STRING(30), allowNull: true },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
  role: {
    type: DataTypes.ENUM('Customer', 'Rider', 'Kitchen', 'Manager', 'Admin'),
    allowNull: false,
    defaultValue: 'Customer'
  },
  address: { type: DataTypes.STRING(255), allowNull: true },
  loyaltyPoints: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'loyalty_points' }
});

const MenuCategory = sequelize.define('MenuCategory', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  description: { type: DataTypes.STRING(255), allowNull: true }
});

const MenuItem = sequelize.define('MenuItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  description: { type: DataTypes.STRING(500), allowNull: true },
  basePrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'base_price' },
  isAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_available' }
});

const MenuVariant = sequelize.define('MenuVariant', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

const MenuAddon = sequelize.define('MenuAddon', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

const Inventory = sequelize.define('Inventory', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  unit: { type: DataTypes.STRING(20), allowNull: false },
  currentStock: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'current_stock' },
  reorderLevel: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'reorder_level' }
});

const ItemIngredient = sequelize.define('ItemIngredient', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  quantity: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

const Cart = sequelize.define('Cart', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }
});

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  notes: { type: DataTypes.STRING(255), allowNull: true },
  variantName: { type: DataTypes.STRING(120), allowNull: true, field: 'variant_name' },
  addonNames: { type: DataTypes.STRING(500), allowNull: true, field: 'addon_names' },
  unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'unit_price' }
});

const Order = sequelize.define('Order', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  orderNumber: { type: DataTypes.STRING(20), allowNull: false, unique: true, field: 'order_number' },
  status: {
    type: DataTypes.ENUM('NEW', 'CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'),
    allowNull: false,
    defaultValue: 'NEW'
  },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  discount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  tax: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  packingFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'packing_fee' },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  deliveryAddress: { type: DataTypes.STRING(255), allowNull: true, field: 'delivery_address' },
  notes: { type: DataTypes.STRING(255), allowNull: true },
  readyFlag: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'ready_flag' },
  prepStartedAt: { type: DataTypes.DATE, allowNull: true, field: 'prep_started_at' },
  prepCompletedAt: { type: DataTypes.DATE, allowNull: true, field: 'prep_completed_at' },
  dispatchedAt: { type: DataTypes.DATE, allowNull: true, field: 'dispatched_at' }
});

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  variantName: { type: DataTypes.STRING(120), allowNull: true, field: 'variant_name' },
  addonNames: { type: DataTypes.STRING(500), allowNull: true, field: 'addon_names' }
});

const OrderStatusTimeline = sequelize.define('OrderStatusTimeline', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  status: {
    type: DataTypes.ENUM('NEW', 'CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'),
    allowNull: false
  },
  note: { type: DataTypes.STRING(255), allowNull: true }
});

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  method: { type: DataTypes.STRING(50), allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM('INITIATED', 'PAID', 'FAILED'), allowNull: false, defaultValue: 'INITIATED' },
  transactionRef: { type: DataTypes.STRING(100), allowNull: true, field: 'transaction_ref' }
});

const StockMovement = sequelize.define('StockMovement', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  movementType: { type: DataTypes.ENUM('IN', 'OUT', 'ADJUSTMENT'), allowNull: false, field: 'movement_type' },
  quantity: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  note: { type: DataTypes.STRING(255), allowNull: true }
});

const RiderAssignment = sequelize.define('RiderAssignment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  status: { type: DataTypes.ENUM('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'DELIVERED'), allowNull: false, defaultValue: 'ASSIGNED' },
  currentLat: { type: DataTypes.DECIMAL(10, 6), allowNull: true, field: 'current_lat' },
  currentLng: { type: DataTypes.DECIMAL(10, 6), allowNull: true, field: 'current_lng' },
  acceptedAt: { type: DataTypes.DATE, allowNull: true, field: 'accepted_at' },
  deliveredAt: { type: DataTypes.DATE, allowNull: true, field: 'delivered_at' },
  cashCollected: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'cash_collected' },
  cashReconciledAt: { type: DataTypes.DATE, allowNull: true, field: 'cash_reconciled_at' }
});

const Coupon = sequelize.define('Coupon', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  code: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  type: { type: DataTypes.ENUM('PERCENT', 'FLAT'), allowNull: false },
  value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  minOrderAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'min_order_amount' },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  expiresAt: { type: DataTypes.DATE, allowNull: true, field: 'expires_at' }
});

const Review = sequelize.define('Review', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  rating: { type: DataTypes.INTEGER, allowNull: false },
  comment: { type: DataTypes.STRING(500), allowNull: true }
});

// Associations
MenuCategory.hasMany(MenuItem, { foreignKey: { allowNull: false } });
MenuItem.belongsTo(MenuCategory);

MenuItem.hasMany(MenuVariant, { foreignKey: { allowNull: false } });
MenuVariant.belongsTo(MenuItem);

MenuItem.hasMany(MenuAddon, { foreignKey: { allowNull: false } });
MenuAddon.belongsTo(MenuItem);

MenuItem.belongsToMany(Inventory, { through: ItemIngredient, foreignKey: { name: 'MenuItemId', allowNull: false } });
Inventory.belongsToMany(MenuItem, { through: ItemIngredient, foreignKey: { name: 'InventoryId', allowNull: false } });
ItemIngredient.belongsTo(MenuItem);
ItemIngredient.belongsTo(Inventory);

User.hasOne(Cart, { foreignKey: { allowNull: false } });
Cart.belongsTo(User);

Cart.hasMany(CartItem, { foreignKey: { allowNull: false } });
CartItem.belongsTo(Cart);

MenuItem.hasMany(CartItem, { foreignKey: { allowNull: false } });
CartItem.belongsTo(MenuItem);

User.hasMany(Order, { foreignKey: { allowNull: false } });
Order.belongsTo(User);

Order.hasMany(OrderItem, { foreignKey: { allowNull: false } });
OrderItem.belongsTo(Order);

MenuItem.hasMany(OrderItem, { foreignKey: { allowNull: false } });
OrderItem.belongsTo(MenuItem);

Order.hasMany(OrderStatusTimeline, { foreignKey: { allowNull: false } });
OrderStatusTimeline.belongsTo(Order);

Order.hasOne(Payment, { foreignKey: { allowNull: false } });
Payment.belongsTo(Order);

Order.hasOne(RiderAssignment, { foreignKey: { allowNull: true } });
RiderAssignment.belongsTo(Order);

User.hasMany(RiderAssignment, { foreignKey: { name: 'riderId', allowNull: true } });
RiderAssignment.belongsTo(User, { as: 'rider', foreignKey: { name: 'riderId', allowNull: true } });

Coupon.hasMany(Order, { foreignKey: { name: 'couponId', allowNull: true } });
Order.belongsTo(Coupon, { foreignKey: { name: 'couponId', allowNull: true } });

User.hasMany(Review, { foreignKey: { allowNull: false } });
Review.belongsTo(User);

MenuItem.hasMany(Review, { foreignKey: { allowNull: false } });
Review.belongsTo(MenuItem);

Inventory.hasMany(StockMovement, { foreignKey: { allowNull: false } });
StockMovement.belongsTo(Inventory);
Order.hasMany(StockMovement, { foreignKey: { name: 'OrderId', allowNull: true } });
StockMovement.belongsTo(Order, { foreignKey: { name: 'OrderId', allowNull: true } });

module.exports = {
  sequelize,
  User,
  MenuCategory,
  MenuItem,
  MenuVariant,
  MenuAddon,
  Inventory,
  ItemIngredient,
  Cart,
  CartItem,
  Order,
  OrderItem,
  OrderStatusTimeline,
  Payment,
  StockMovement,
  RiderAssignment,
  Coupon,
  Review
};
