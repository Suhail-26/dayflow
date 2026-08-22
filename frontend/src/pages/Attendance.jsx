import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Attendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');

  async function loadRecords() {
    const endpoint = user.role === 'Admin' ? '/attendance/all' : '/attendance/me';
    const res = await api.get(endpoint);
    setRecords(res.data);
  }

  useEffect(() => { loadRecords(); }, [user]);

  async function handleCheckIn() {
    setError('');
    try {
      await api.post('/attendance/checkin');
      loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    }
  }

  async function handleCheckOut() {
    setError('');
    try {
      await api.post('/attendance/checkout');
      loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Attendance</h1>

      {user.role !== 'Admin' && (
        <div className="bg-white p-6 rounded-lg shadow mb-8 flex gap-4">
          <button onClick={handleCheckIn} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Check In
          </button>
          <button onClick={handleCheckOut} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
            Check Out
          </button>
        </div>
      )}
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="font-semibold mb-4">
          {user.role === 'Admin' ? 'All Attendance Records' : 'My Attendance History'}
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              {user.role === 'Admin' && <th className="py-2">Employee</th>}
              <th>Date</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id} className="border-b last:border-0">
                {user.role === 'Admin' && <td className="py-2">{r.user?.name}</td>}
                <td>{r.date}</td>
                <td>{r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '-'}</td>
                <td>{r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '-'}</td>
                <td>
                  <span className="px-2 py-1 rounded text-xs bg-indigo-100 text-indigo-700">
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={5} className="text-gray-400 py-4 text-center">No records yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
