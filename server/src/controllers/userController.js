const User = require('../models/User');
const { createError } = require('../utils/errors');
const bcrypt = require('bcryptjs');

// GET /api/users/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me
const updateMe = async (req, res, next) => {
  try {
    const { name, avatar, notificationPreferences } = req.body;
    const update = {};
    if (name) update.name = name;
    if (avatar !== undefined) update.avatar = avatar;
    if (notificationPreferences) update.notificationPreferences = notificationPreferences;

    const user = await User.findByIdAndUpdate(req.user.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me/password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!(await user.comparePassword(currentPassword))) {
      return next(createError(400, 'Current password is incorrect'));
    }
    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};

// GET /api/users — Admin only
const listUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select('-refreshTokens').skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);

    res.json({ success: true, data: users, meta: { total, page, limit } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe, changePassword, listUsers };
