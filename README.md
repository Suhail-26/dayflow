# Dayflow HRMS — Setup Guide

## What's included
- **Backend** (Node/Express/MongoDB): Auth (JWT), role-based access, employee profiles,
  attendance check-in/out, leave apply/approve, payroll view/edit.
- **Frontend** (React/Vite/Tailwind): Login/Signup, role-aware Dashboard, Profile,
  Attendance, Leave, Payroll pages.

## 1. Get a free MongoDB database
1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a free M0 cluster.
3. Under "Database Access", create a DB user with a password.
4. Under "Network Access", add `0.0.0.0/0` (allow from anywhere — fine for a hackathon).
5. Click "Connect" → "Drivers" → copy the connection string
   (looks like `mongodb+srv://user:pass@cluster0.mongodb.net/`).

## 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Open `.env` and paste your MongoDB URI into `MONGO_URI`, and set any random string for `JWT_SECRET`.

Run it:
```bash
npm run dev
```
You should see `MongoDB connected` and `Server running on port 5000`.

## 3. Frontend setup
Open a **new terminal**:
```bash
cd frontend
npm install
npm run dev
```
Open the printed URL (usually `http://localhost:5173`).

## 4. Try the full demo flow
1. Sign up as an **Employee** (any email/password, 6+ chars incl. a number).
2. Sign up again as **Admin / HR** with a different email.
3. Log in as the Employee → go to **Attendance** → Check In.
4. Go to **Leave** → apply for a leave.
5. Log out, log in as **Admin** → go to **Leave** → Approve/Reject it.
6. Log back in as Employee → see the status updated.
7. As Admin, go to **Payroll** → set a base salary for the employee.
8. Log in as Employee → check **Payroll** → see the read-only salary.

## 5. Load demo data (recommended before presenting)
```bash
cd backend
node seed.js
```
This creates 1 admin + 4 employees, a week of attendance history, and leave requests in
different states (pending/approved/rejected). Password for every seeded account: `password123`.
See the printed emails in your terminal after running it.

## 6. What's already built
- ✅ Auth (signup/login, JWT, role-based access)
- ✅ Role-aware dashboard with attendance analytics chart + "on leave today" widget (Admin)
- ✅ Attendance check-in/check-out + history
- ✅ Leave apply/approve/reject workflow
- ✅ Payroll (read-only for employee, editable for Admin)

## 7. What to build next (if time remains)
- [ ] Salary slip PDF generation (`pdfkit` on backend)
- [ ] Email verification on signup (mock with a "verified" flag for demo)
- [ ] Half-day / Absent auto-detection based on check-in time

## 8. Deployment & Demo
- See `DEPLOYMENT.md` for step-by-step Render (backend) + Vercel (frontend) deployment
- See `DEMO_SCRIPT.md` for a rehearsed 2-3 minute presentation flow using the seeded accounts
