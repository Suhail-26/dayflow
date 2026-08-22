// Run this once to populate your database with realistic demo data.
// Usage: cd backend && node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing old demo data...');

  // Wipe existing data so this script is safe to re-run
  await User.deleteMany({});
  await Attendance.deleteMany({});
  await Leave.deleteMany({});

  const password = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    employeeId: 'ADM001',
    name: 'Priya Sharma',
    email: 'admin@dayflow.com',
    password,
    role: 'Admin',
    jobTitle: 'HR Manager',
    department: 'Human Resources',
    baseSalary: 85000,
  });

  const employeesData = [
    { employeeId: 'EMP001', name: 'Arjun Nair', email: 'arjun@dayflow.com', jobTitle: 'Software Engineer', department: 'Engineering', baseSalary: 62000, phone: '9876543210', address: 'Coimbatore, TN' },
    { employeeId: 'EMP002', name: 'Sneha Reddy', email: 'sneha@dayflow.com', jobTitle: 'UI/UX Designer', department: 'Design', baseSalary: 58000, phone: '9876543211', address: 'Bangalore, KA' },
    { employeeId: 'EMP003', name: 'Rahul Verma', email: 'rahul@dayflow.com', jobTitle: 'Sales Executive', department: 'Sales', baseSalary: 45000, phone: '9876543212', address: 'Chennai, TN' },
    { employeeId: 'EMP004', name: 'Divya Krishnan', email: 'divya@dayflow.com', jobTitle: 'Marketing Lead', department: 'Marketing', baseSalary: 55000, phone: '9876543213', address: 'Coimbatore, TN' },
  ];

  const employees = [];
  for (const data of employeesData) {
    const emp = await User.create({ ...data, password, role: 'Employee' });
    employees.push(emp);
  }

  console.log(`Created ${employees.length} employees + 1 admin`);

  // Create attendance for the last 7 days for each employee
  const statuses = ['Present', 'Present', 'Present', 'HalfDay', 'Present'];
  for (const emp of employees) {
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      // Skip weekends for realism
      const day = date.getDay();
      if (day === 0 || day === 6) continue;

      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const checkIn = new Date(date);
      checkIn.setHours(9, Math.floor(Math.random() * 30), 0);
      const checkOut = new Date(date);
      checkOut.setHours(18, Math.floor(Math.random() * 30), 0);

      await Attendance.create({
        user: emp._id,
        date: dateStr,
        checkIn,
        checkOut: i === 0 ? undefined : checkOut, // today: no checkout yet, for demo
        status,
      });
    }
  }
  console.log('Attendance records created for the last 7 working days');

  // Create a few leave requests in different states
  await Leave.create({
    user: employees[0]._id,
    leaveType: 'Sick',
    startDate: new Date(),
    endDate: new Date(Date.now() + 86400000),
    remarks: 'Fever, need rest',
    status: 'Pending',
  });

  await Leave.create({
    user: employees[1]._id,
    leaveType: 'Paid',
    startDate: new Date(Date.now() + 3 * 86400000),
    endDate: new Date(Date.now() + 5 * 86400000),
    remarks: 'Family function',
    status: 'Approved',
    adminComment: 'Approved, enjoy!',
  });

  await Leave.create({
    user: employees[2]._id,
    leaveType: 'Unpaid',
    startDate: new Date(Date.now() - 2 * 86400000),
    endDate: new Date(Date.now() - 1 * 86400000),
    remarks: 'Personal work',
    status: 'Rejected',
    adminComment: 'Too many pending sales calls this week',
  });

  await Leave.create({
    user: employees[3]._id,
    leaveType: 'Paid',
    startDate: new Date(),
    endDate: new Date(Date.now() + 86400000),
    remarks: 'Attending a conference',
    status: 'Pending',
  });

  console.log('Leave requests created (2 pending, 1 approved, 1 rejected)');

  console.log('\n✅ Seed complete!\n');
  console.log('Login credentials (password for all: password123):');
  console.log('  Admin:    admin@dayflow.com');
  console.log('  Employee: arjun@dayflow.com, sneha@dayflow.com, rahul@dayflow.com, divya@dayflow.com');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
