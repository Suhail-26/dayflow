# Dayflow — Demo Script (2–3 minutes)

Rehearse this exact sequence 2-3 times before presenting. Use the seeded demo accounts
(run `node seed.js` in `backend` first) so data looks realistic — don't demo with empty accounts.

**Login credentials (from seed script):**
- Admin: `admin@dayflow.com` / `password123`
- Employee: `arjun@dayflow.com` / `password123`

---

### 1. Open with the problem (10 sec)
"HR teams juggle attendance, leave approvals, and payroll across spreadsheets and email
threads. Dayflow brings all of it into one role-based system — for both employees and HR."

### 2. Show the Employee side (45 sec)
- Log in as `arjun@dayflow.com`
- Point out the **role-aware dashboard** — quick-access cards for Profile, Attendance, Leave, Payroll
- Go to **Attendance** → show check-in/check-out and the weekly history table
- Go to **Leave** → apply for a new leave request live (pick a date, add a remark, submit)
  → "This goes straight into the Admin's approval queue in real time."
- Go to **Payroll** → show it's read-only for employees

### 3. Switch to Admin (45 sec)
- Log out, log in as `admin@dayflow.com`
- Land on the **Admin dashboard** → point out the **attendance analytics chart** (last 7 days,
  stacked by status) and the **"On Leave Today"** widget
  → "This gives HR an at-a-glance view without digging through records."
- Go to **Leave** → find the leave request Arjun just submitted → **Approve it** live
- Go to **Profile** → show the full employee list, and that Admin can edit any employee's details
- Go to **Payroll** → update Arjun's base salary to show admin control

### 4. Close the loop (20 sec)
- Log back in as `arjun@dayflow.com`
- Show the leave request now shows **Approved**
→ "One coherent flow: employee action → admin decision → reflected back instantly."

### 5. Closing line (10 sec)
"Built end-to-end in [X hours] with a full auth system, role-based access control, and
live approval workflows — ready to scale with payslip generation and email notifications next."

---

## Tips
- Practice the login-switching quickly — have both email/password pairs written on a sticky note
  next to your keyboard so you don't fumble typing them live.
- If Wi-Fi is unreliable at the venue, have the app also running locally as backup
  (`npm run dev` in both folders) in case the deployed version is slow to wake up.
- Anticipate one judge question: "What was hardest to build?" — a good honest answer here is
  role-based access control (making sure Employees can never hit Admin-only routes) since it
  touches both backend middleware and frontend routing.
- Don't over-explain the tech stack unless asked — lead with the user flow, not the code.
