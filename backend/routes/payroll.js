const express = require('express');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/payroll/me - Employee: read-only view of own salary
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user.id).select('name employeeId baseSalary department jobTitle');
  res.json(user);
});

// GET /api/payroll/all - Admin: view all employees' payroll
router.get('/all', protect, requireRole('Admin'), async (req, res) => {
  const users = await User.find().select('name employeeId baseSalary department jobTitle');
  res.json(users);
});

// PUT /api/payroll/:id - Admin: update salary structure
router.put('/:id', protect, requireRole('Admin'), async (req, res) => {
  const { baseSalary } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { baseSalary }, { new: true }).select('-password');
  res.json(user);
});

module.exports = router;
