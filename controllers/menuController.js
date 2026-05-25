const { Op } = require('sequelize');
const { MenuCategory, MenuItem, MenuVariant, MenuAddon, Inventory, Review } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const getPagination = require('../utils/pagination');

exports.createCategory = asyncHandler(async (req, res) => {
  console.log('[MENU] Create category');
  console.log('[DB] MenuCategory.create');
  const category = await MenuCategory.create(req.body);
  console.log('[DB] MenuCategory.create result', category.id);
  return res.status(201).json(category);
});

exports.listCategories = asyncHandler(async (req, res) => {
  console.log('[DB] MenuCategory.findAll');
  const categories = await MenuCategory.findAll();
  console.log('[DB] MenuCategory.findAll result', categories.length);
  return res.json(categories);
});

exports.createItem = asyncHandler(async (req, res) => {
  console.log('[MENU] Create item');
  console.log('[DB] MenuItem.create');
  const item = await MenuItem.create(req.body);
  console.log('[DB] MenuItem.create result', item.id);
  return res.status(201).json(item);
});

exports.listItems = asyncHandler(async (req, res) => {
  const { page, limit, offset, sortBy, sortOrder } = getPagination(req.query);
  const where = {};
  if (req.query.categoryId) where.MenuCategoryId = req.query.categoryId;
  if (req.query.isAvailable !== undefined) where.isAvailable = req.query.isAvailable === 'true';
  if (req.query.search) where.name = { [Op.like]: `%${req.query.search}%` };

  const { rows, count } = await MenuItem.findAndCountAll({
    where,
    include: [MenuCategory, MenuVariant, MenuAddon, { model: Review }],
    limit,
    offset,
    order: [[sortBy, sortOrder]]
  });

  console.log('[DB] MenuItem.findAndCountAll result', count);
  return res.json({ page, limit, total: count, items: rows });
});

exports.updateItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  await item.update(req.body);
  return res.json(item);
});

exports.deleteItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  await item.destroy();
  return res.json({ message: 'Item deleted' });
});

exports.addVariant = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByPk(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  const variant = await MenuVariant.create({ ...req.body, MenuItemId: item.id });
  return res.status(201).json(variant);
});

exports.addAddon = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByPk(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  const addon = await MenuAddon.create({ ...req.body, MenuItemId: item.id });
  return res.status(201).json(addon);
});

exports.listVariants = asyncHandler(async (req, res) => {
  const variants = await MenuVariant.findAll({ where: { MenuItemId: req.params.itemId } });
  return res.json(variants);
});

exports.listAddons = asyncHandler(async (req, res) => {
  const addons = await MenuAddon.findAll({ where: { MenuItemId: req.params.itemId } });
  return res.json(addons);
});
