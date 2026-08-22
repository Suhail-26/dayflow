const express = require('express');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/employees/me - logged-in user's own profile
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
});

// PUT /api/employees/me - employee can edit limited fields
router.put('/me', protect, async (req, res) => {
  const { phone, address, profilePic } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { phone, address, profilePic },
    { new: true }
  ).select('-password');
  res.json(user);
});

// GET /api/employees - Admin only: list all employees
router.get('/', protect, requireRole('Admin'), async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// PUT /api/employees/:id - Admin only: edit any employee's full details
router.put('/:id', protect, requireRole('Admin'), async (req, res) => {
  const updates = req.body;
  delete updates.password; // don't allow password changes here
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  res.json(user);
});

module.exports = router;
