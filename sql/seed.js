require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, MenuCategory, MenuItem, MenuVariant, MenuAddon, Inventory, ItemIngredient, Coupon } = require('../models');

const run = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const passwordHash = await bcrypt.hash('Password123', 10);

    const [admin] = await User.findOrCreate({
      where: { email: 'admin@kitchendash.com' },
      defaults: { name: 'Admin', email: 'admin@kitchendash.com', passwordHash, role: 'Admin' }
    });

    const [manager] = await User.findOrCreate({
      where: { email: 'manager@kitchendash.com' },
      defaults: { name: 'Manager', email: 'manager@kitchendash.com', passwordHash, role: 'Manager' }
    });

    await User.findOrCreate({
      where: { email: 'customer@kitchendash.com' },
      defaults: { name: 'Customer', email: 'customer@kitchendash.com', passwordHash, role: 'Customer' }
    });

    await User.findOrCreate({
      where: { email: 'yazanalaghbar666@gmail.com' },
      defaults: { name: 'Yazan', email: 'yazanalaghbar666@gmail.com', passwordHash, role: 'Customer', phone: '' }
    });

    const cat = await MenuCategory.create({ name: 'Burgers', description: 'Fresh burgers' });
    const item = await MenuItem.create({ name: 'Classic Burger', description: 'Beef patty', basePrice: 5.99, MenuCategoryId: cat.id });
    const ingredient = await Inventory.create({ name: 'Beef Patty', unit: 'pcs', currentStock: 50, reorderLevel: 10 });
    await ItemIngredient.create({ MenuItemId: item.id, InventoryId: ingredient.id, quantity: 1 });

    await MenuVariant.bulkCreate([
      { name: 'Single', price: 5.99, MenuItemId: item.id },
      { name: 'Double', price: 7.99, MenuItemId: item.id }
    ]);

    await MenuAddon.bulkCreate([
      { name: 'Cheese', price: 0.99, MenuItemId: item.id },
      { name: 'Bacon', price: 1.49, MenuItemId: item.id }
    ]);

    await Coupon.findOrCreate({ where: { code: 'WELCOME10' }, defaults: { type: 'PERCENT', value: 10, minOrderAmount: 10 } });

    console.log('Seed completed');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed', err);
    process.exit(1);
  }
};

run();
