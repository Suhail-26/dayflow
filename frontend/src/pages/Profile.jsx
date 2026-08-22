import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ phone: '', address: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/employees/me').then((res) => {
      setProfile(res.data);
      setForm({ phone: res.data.phone || '', address: res.data.address || '' });
    });
    if (user.role === 'Admin') {
      api.get('/employees').then((res) => setEmployees(res.data));
    }
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    const res = await api.put('/employees/me', form);
    setProfile(res.data);
    setMessage('Profile updated!');
    setTimeout(() => setMessage(''), 2000);
  }

  if (!profile) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <div className="bg-white p-6 rounded-lg shadow mb-8 grid grid-cols-2 gap-4">
        <Info label="Name" value={profile.name} />
        <Info label="Employee ID" value={profile.employeeId} />
        <Info label="Email" value={profile.email} />
        <Info label="Department" value={profile.department || '-'} />
        <Info label="Job Title" value={profile.jobTitle || '-'} />
        <Info label="Date of Joining" value={new Date(profile.dateOfJoining).toLocaleDateString()} />
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="font-semibold mb-4">Edit Contact Details</h2>
        {message && <p className="text-green-600 text-sm mb-3">{message}</p>}
        <label className="block text-sm mb-1">Phone</label>
        <input
          className="w-full border rounded px-3 py-2 mb-3"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <label className="block text-sm mb-1">Address</label>
        <input
          className="w-full border rounded px-3 py-2 mb-4"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
          Save Changes
        </button>
      </form>

      {user.role === 'Admin' && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="font-semibold mb-4">All Employees</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Name</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id} className="border-b last:border-0">
                  <td className="py-2">{emp.name}</td>
                  <td>{emp.employeeId}</td>
                  <td>{emp.department || '-'}</td>
                  <td>{emp.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
