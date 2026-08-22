const express = require('express');
const Leave = require('../models/Leave');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/leave/apply - Employee applies for leave
router.post('/apply', protect, async (req, res) => {
  const { leaveType, startDate, endDate, remarks } = req.body;
  if (!leaveType || !startDate || !endDate) {
    return res.status(400).json({ message: 'Leave type and dates are required' });
  }
  const leave = await Leave.create({
    user: req.user.id,
    leaveType,
    startDate,
    endDate,
    remarks,
  });
  res.status(201).json(leave);
});

// GET /api/leave/me - Employee's own leave requests
router.get('/me', protect, async (req, res) => {
  const leaves = await Leave.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(leaves);
});

// GET /api/leave/all - Admin: view all leave requests
router.get('/all', protect, requireRole('Admin'), async (req, res) => {
  const leaves = await Leave.find().populate('user', 'name employeeId department').sort({ createdAt: -1 });
  res.json(leaves);
});

// GET /api/leave/today - Admin: employees approved on leave today
router.get('/today', protect, requireRole('Admin'), async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const leaves = await Leave.find({
    status: 'Approved',
    startDate: { $lte: today },
    endDate: { $gte: today },
  }).populate('user', 'name employeeId department');
  res.json(leaves);
});

// PUT /api/leave/:id/decide - Admin: approve or reject
router.put('/:id/decide', protect, requireRole('Admin'), async (req, res) => {
  const { status, adminComment } = req.body; // status: 'Approved' | 'Rejected'
  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be Approved or Rejected' });
  }
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status, adminComment },
    { new: true }
  );
  res.json(leave);
});

module.exports = router;
