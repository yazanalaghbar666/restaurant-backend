const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.getProfile = asyncHandler(async (req, res) => {
  console.log('[USER] Get profile', req.user.id);
  const user = await User.findByPk(req.user.id, { attributes: { exclude: ['passwordHash'] } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json(user);
});

exports.updateProfile = asyncHandler(async (req, res) => {
  console.log('[USER] Update profile', req.user.id);
  const { name, phone, address } = req.body;
  const user = await User.findByPk(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.name = name ?? user.name;
  user.phone = phone ?? user.phone;
  user.address = address ?? user.address;
  await user.save();
  return res.json({ message: 'Profile updated', user: { id: user.id, name: user.name, email: user.email, phone: user.phone, address: user.address, role: user.role, loyaltyPoints: user.loyaltyPoints } });
});

exports.listUsers = asyncHandler(async (req, res) => {
  console.log('[USER] List users');
  const users = await User.findAll({ attributes: { exclude: ['passwordHash'] } });
  return res.json(users);
});
