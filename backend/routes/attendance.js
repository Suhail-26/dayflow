const express = require('express');
const Attendance = require('../models/Attendance');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

function todayStr() {
  return new Date().toISOString().split('T')[0]; // 'YYYY-MM-DD'
}

// POST /api/attendance/checkin
router.post('/checkin', protect, async (req, res) => {
  const date = todayStr();
  let record = await Attendance.findOne({ user: req.user.id, date });
  if (record && record.checkIn) {
    return res.status(400).json({ message: 'Already checked in today' });
  }
  if (!record) {
    record = await Attendance.create({ user: req.user.id, date, checkIn: new Date(), status: 'Present' });
  } else {
    record.checkIn = new Date();
    record.status = 'Present';
    await record.save();
  }
  res.json(record);
});

// POST /api/attendance/checkout
router.post('/checkout', protect, async (req, res) => {
  const date = todayStr();
  const record = await Attendance.findOne({ user: req.user.id, date });
  if (!record || !record.checkIn) {
    return res.status(400).json({ message: 'You must check in before checking out' });
  }
  if (record.checkOut) {
    return res.status(400).json({ message: 'Already checked out today' });
  }
  record.checkOut = new Date();
  await record.save();
  res.json(record);
});

// GET /api/attendance/me - employee's own attendance history
router.get('/me', protect, async (req, res) => {
  const records = await Attendance.find({ user: req.user.id }).sort({ date: -1 });
  res.json(records);
});

// GET /api/attendance/all - Admin: view all employees' attendance
router.get('/all', protect, requireRole('Admin'), async (req, res) => {
  const records = await Attendance.find().populate('user', 'name employeeId department').sort({ date: -1 });
  res.json(records);
});

// GET /api/attendance/summary - status counts for the last 7 days (for charts)
router.get('/summary', protect, requireRole('Admin'), async (req, res) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoff = sevenDaysAgo.toISOString().split('T')[0];

  const records = await Attendance.find({ date: { $gte: cutoff } });

  // Group by date -> count of each status
  const grouped = {};
  for (const r of records) {
    if (!grouped[r.date]) grouped[r.date] = { date: r.date, Present: 0, Absent: 0, HalfDay: 0, Leave: 0 };
    grouped[r.date][r.status] += 1;
  }
  const summary = Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  res.json(summary);
});

// GET /api/attendance/user/:userId - Admin: view a specific employee's attendance
router.get('/user/:userId', protect, requireRole('Admin'), async (req, res) => {
  const records = await Attendance.find({ user: req.params.userId }).sort({ date: -1 });
  res.json(records);
});

module.exports = router;
