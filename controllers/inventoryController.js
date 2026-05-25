const { Inventory } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.listInventory = asyncHandler(async (req, res) => {
  const inventory = await Inventory.findAll();
  return res.json(inventory);
});

exports.updateStock = asyncHandler(async (req, res) => {
  const inventory = await Inventory.findByPk(req.params.inventoryId);
  if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
  inventory.currentStock = req.body.stock;
  await inventory.save();
  return res.json(inventory);
});
