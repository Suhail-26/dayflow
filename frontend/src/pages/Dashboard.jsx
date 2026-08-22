import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [onLeaveToday, setOnLeaveToday] = useState([]);

  useEffect(() => {
    async function loadStats() {
      if (user.role === 'Admin') {
        const [employees, leaves, summary, todayLeave] = await Promise.all([
          api.get('/employees'),
          api.get('/leave/all'),
          api.get('/attendance/summary'),
          api.get('/leave/today'),
        ]);
        setStats({
          totalEmployees: employees.data.length,
          pendingLeaves: leaves.data.filter((l) => l.status === 'Pending').length,
        });
        setChartData(summary.data);
        setOnLeaveToday(todayLeave.data);
      } else {
        const leaves = await api.get('/leave/me');
        setStats({
          pendingLeaves: leaves.data.filter((l) => l.status === 'Pending').length,
          totalLeaves: leaves.data.length,
        });
      }
    }
    loadStats();
  }, [user]);

  const employeeCards = [
    { to: '/profile', label: 'My Profile', desc: 'View & edit your details' },
    { to: '/attendance', label: 'Attendance', desc: 'Check in / check out' },
    { to: '/leave', label: 'Leave Requests', desc: 'Apply & track leave' },
    { to: '/payroll', label: 'Payroll', desc: 'View your salary details' },
  ];

  const adminCards = [
    { to: '/profile', label: 'Employee List', desc: 'Manage all employees' },
    { to: '/attendance', label: 'Attendance Records', desc: 'View all attendance' },
    { to: '/leave', label: 'Leave Approvals', desc: 'Approve or reject requests' },
    { to: '/payroll', label: 'Payroll Control', desc: 'Manage salary structures' },
  ];

  const cards = user.role === 'Admin' ? adminCards : employeeCards;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Welcome back, {user.name} 👋</h1>
      <p className="text-gray-500 mb-6">{user.role} Dashboard</p>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {user.role === 'Admin' ? (
            <>
              <StatCard label="Total Employees" value={stats.totalEmployees} />
              <StatCard label="Pending Leave Requests" value={stats.pendingLeaves} />
            </>
          ) : (
            <>
              <StatCard label="Pending Leave Requests" value={stats.pendingLeaves} />
              <StatCard label="Total Leave Applications" value={stats.totalLeaves} />
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="bg-white p-5 rounded-lg shadow hover:shadow-md transition border border-gray-100"
          >
            <h3 className="font-semibold text-indigo-700">{c.label}</h3>
            <p className="text-sm text-gray-500 mt-1">{c.desc}</p>
          </Link>
        ))}
      </div>

      {user.role === 'Admin' && (
        <>
          <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="font-semibold mb-4">Attendance — Last 7 Working Days</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Present" stackId="a" fill="#4f46e5" />
                  <Bar dataKey="HalfDay" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="Absent" stackId="a" fill="#ef4444" />
                  <Bar dataKey="Leave" stackId="a" fill="#94a3b8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm">No attendance data yet.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="font-semibold mb-4">On Leave Today</h2>
            {onLeaveToday.length > 0 ? (
              <ul className="divide-y">
                {onLeaveToday.map((l) => (
                  <li key={l._id} className="py-2 flex justify-between text-sm">
                    <span className="font-medium">{l.user?.name}</span>
                    <span className="text-gray-500">{l.leaveType} leave — {l.user?.department}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400 text-sm">No one is on approved leave today. 🎉</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
      <p className="text-3xl font-bold text-indigo-700">{value ?? '-'}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}
