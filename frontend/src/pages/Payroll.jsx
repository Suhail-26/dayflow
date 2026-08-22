import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Payroll() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [salaryInput, setSalaryInput] = useState('');

  async function loadPayroll() {
    const endpoint = user.role === 'Admin' ? '/payroll/all' : '/payroll/me';
    const res = await api.get(endpoint);
    setData(res.data);
  }

  useEffect(() => { loadPayroll(); }, [user]);

  async function handleUpdate(id) {
    await api.put(`/payroll/${id}`, { baseSalary: Number(salaryInput) });
    setEditingId(null);
    loadPayroll();
  }

  if (!data) return <div className="p-8">Loading...</div>;

  if (user.role !== 'Admin') {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Payroll</h1>
        <div className="bg-white p-6 rounded-lg shadow grid grid-cols-2 gap-4">
          <Info label="Name" value={data.name} />
          <Info label="Employee ID" value={data.employeeId} />
          <Info label="Job Title" value={data.jobTitle || '-'} />
          <Info label="Department" value={data.department || '-'} />
          <Info label="Base Salary" value={`₹${data.baseSalary?.toLocaleString() || 0}`} />
        </div>
        <p className="text-xs text-gray-400 mt-3">Payroll data is read-only.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Payroll Control</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Name</th>
              <th>Employee ID</th>
              <th>Department</th>
              <th>Base Salary</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((emp) => (
              <tr key={emp._id} className="border-b last:border-0">
                <td className="py-2">{emp.name}</td>
                <td>{emp.employeeId}</td>
                <td>{emp.department || '-'}</td>
                <td>
                  {editingId === emp._id ? (
                    <input
                      type="number"
                      className="border rounded px-2 py-1 w-28"
                      value={salaryInput}
                      onChange={(e) => setSalaryInput(e.target.value)}
                    />
                  ) : (
                    `₹${emp.baseSalary?.toLocaleString() || 0}`
                  )}
                </td>
                <td>
                  {editingId === emp._id ? (
                    <button
                      onClick={() => handleUpdate(emp._id)}
                      className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                    >
                      Save
                    </button>
                  ) : (
                    <button
                      onClick={() => { setEditingId(emp._id); setSalaryInput(emp.baseSalary || 0); }}
                      className="text-xs bg-gray-200 px-2 py-1 rounded hover:bg-gray-300"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
