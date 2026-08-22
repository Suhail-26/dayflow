import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Signup() {
  const [form, setForm] = useState({
    employeeId: '', name: '', email: '', password: '', role: 'Employee',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/signup', form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6 text-indigo-700">Create your account</h1>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        {success && <p className="text-green-600 text-sm mb-3">{success}</p>}

        <input
          name="employeeId" placeholder="Employee ID"
          className="w-full border rounded px-3 py-2 mb-3"
          value={form.employeeId} onChange={handleChange} required
        />
        <input
          name="name" placeholder="Full Name"
          className="w-full border rounded px-3 py-2 mb-3"
          value={form.name} onChange={handleChange} required
        />
        <input
          name="email" type="email" placeholder="Email"
          className="w-full border rounded px-3 py-2 mb-3"
          value={form.email} onChange={handleChange} required
        />
        <input
          name="password" type="password" placeholder="Password (6+ chars, incl. a number)"
          className="w-full border rounded px-3 py-2 mb-3"
          value={form.password} onChange={handleChange} required
        />
        <select
          name="role" className="w-full border rounded px-3 py-2 mb-6"
          value={form.role} onChange={handleChange}
        >
          <option value="Employee">Employee</option>
          <option value="Admin">Admin / HR</option>
        </select>

        <button className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
          Sign Up
        </button>

        <p className="text-sm text-center mt-4">
          Already have an account? <Link to="/login" className="text-indigo-600 font-medium">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
