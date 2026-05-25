const { Coupon } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  return res.status(201).json(coupon);
});

exports.listCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.findAll();
  return res.json(coupons);
});
