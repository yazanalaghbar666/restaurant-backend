const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Cart } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  console.log('[AUTH] Register request', email);
  console.log('[DB] User.findOne by email');
  const existing = await User.findOne({ where: { email } });
  console.log('[DB] User.findOne result', existing ? existing.id : null);
  if (existing) return res.status(409).json({ message: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    console.log('[DB] User.create');
    const user = await User.create({ name, email, phone, passwordHash, role });
    console.log('[DB] User.create result', user.id);
    console.log('[DB] Cart.create');
    await Cart.create({ UserId: user.id });

    const token = signToken(user);
    return res.status(201).json({ message: 'Registered', token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    if (err && err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    throw err;
  }
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  console.log('[AUTH] Login request', email);
  console.log('[DB] User.findOne by email');
  const user = await User.findOne({ where: { email } });
  console.log('[DB] User.findOne result', user ? user.id : null);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user);
  return res.json({ message: 'Logged in', token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

exports.logout = asyncHandler(async (req, res) => {
  console.log('[AUTH] Logout', req.user?.id);
  return res.json({ message: 'Logged out (client should discard token)' });
});
