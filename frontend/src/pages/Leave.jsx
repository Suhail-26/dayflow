import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Leave() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ leaveType: 'Paid', startDate: '', endDate: '', remarks: '' });
  const [error, setError] = useState('');

  async function loadLeaves() {
    const endpoint = user.role === 'Admin' ? '/leave/all' : '/leave/me';
    const res = await api.get(endpoint);
    setLeaves(res.data);
  }

  useEffect(() => { loadLeaves(); }, [user]);

  async function handleApply(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leave/apply', form);
      setForm({ leaveType: 'Paid', startDate: '', endDate: '', remarks: '' });
      loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply');
    }
  }

  async function handleDecision(id, status) {
    const adminComment = status === 'Rejected' ? prompt('Reason for rejection (optional):') || '' : '';
    await api.put(`/leave/${id}/decide`, { status, adminComment });
    loadLeaves();
  }

  const statusColor = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Leave Management</h1>

      {user.role !== 'Admin' && (
        <form onSubmit={handleApply} className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="font-semibold mb-4">Apply for Leave</h2>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm mb-1">Leave Type</label>
              <select
                className="w-full border rounded px-3 py-2"
                value={form.leaveType}
                onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              >
                <option>Paid</option>
                <option>Sick</option>
                <option>Unpaid</option>
              </select>
            </div>
            <div />
            <div>
              <label className="block text-sm mb-1">Start Date</label>
              <input
                type="date" required
                className="w-full border rounded px-3 py-2"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm mb-1">End Date</label>
              <input
                type="date" required
                className="w-full border rounded px-3 py-2"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
          <label className="block text-sm mb-1">Remarks</label>
          <textarea
            className="w-full border rounded px-3 py-2 mb-4"
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
          />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            Submit Request
          </button>
        </form>
      )}

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="font-semibold mb-4">
          {user.role === 'Admin' ? 'All Leave Requests' : 'My Leave Requests'}
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              {user.role === 'Admin' && <th className="py-2">Employee</th>}
              <th>Type</th>
              <th>From</th>
              <th>To</th>
              <th>Remarks</th>
              <th>Status</th>
              {user.role === 'Admin' && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.map((l) => (
              <tr key={l._id} className="border-b last:border-0">
                {user.role === 'Admin' && <td className="py-2">{l.user?.name}</td>}
                <td>{l.leaveType}</td>
                <td>{new Date(l.startDate).toLocaleDateString()}</td>
                <td>{new Date(l.endDate).toLocaleDateString()}</td>
                <td className="max-w-[160px] truncate">{l.remarks || '-'}</td>
                <td>
                  <span className={`px-2 py-1 rounded text-xs ${statusColor[l.status]}`}>
                    {l.status}
                  </span>
                </td>
                {user.role === 'Admin' && (
                  <td className="flex gap-2 py-2">
                    {l.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => handleDecision(l._id, 'Approved')}
                          className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDecision(l._id, 'Rejected')}
                          className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">Decided</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {leaves.length === 0 && (
              <tr><td colSpan={7} className="text-gray-400 py-4 text-center">No leave requests yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
