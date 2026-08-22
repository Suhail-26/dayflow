import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/profile', label: 'Profile' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/leave', label: 'Leave' },
    { to: '/payroll', label: 'Payroll' },
  ];

  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <div className="font-bold text-lg">Dayflow</div>
      <div className="flex gap-6">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="hover:text-indigo-200 text-sm font-medium">
            {l.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span>{user.name} ({user.role})</span>
        <button onClick={handleLogout} className="bg-indigo-900 px-3 py-1 rounded hover:bg-indigo-800">
          Logout
        </button>
      </div>
    </nav>
  );
}
