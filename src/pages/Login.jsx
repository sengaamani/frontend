import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

// ---------------- AXIOS INSTANCE ----------------
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('medcore_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medcore_token');
      localStorage.removeItem('medcore_user');
    }
    return Promise.reject(err);
  }
);
// ------------------------------------------------

export default function Login() {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({
    username: 'admin',
    password: 'admin123',
    role: 'receptionist'
  });
  const [error, setError] = useState('');

  const { login: setAuthStateInContext } = useAuth();
  const navigate = useNavigate();

  // ✅ FIXED: NO LOOP + SAFE REDIRECT
  useEffect(() => {
    const token = localStorage.getItem('medcore_token');

    if (token && window.location.pathname !== '/') {
      navigate('/', { replace: true });
    }
  }, []); // IMPORTANT: empty dependency array

  // ---------------- HANDLE SUBMIT ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      let response;

      if (tab === 'login') {
        response = await API.post('/auth/login', {
          username: form.username,
          password: form.password
        });
      } else {
        response = await API.post('/auth/register', {
          username: form.username,
          password: form.password,
          role: form.role
        });
      }

      const { token, user } = response.data;

      // Save auth data
      localStorage.setItem('medcore_token', token);
      localStorage.setItem('medcore_user', JSON.stringify(user));

      // Update context safely
      if (setAuthStateInContext) {
        setAuthStateInContext(user);
      }

      navigate('/', { replace: true });

    } catch (err) {
      // ✅ SAFE ERROR HANDLING
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Authentication failed';

      setError(msg);
    }
  };

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // ---------------- UI ----------------
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow">

        {/* Tabs */}
        <div className="flex mb-4 bg-gray-100 p-1 rounded-lg">
          {['login', 'register'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setError('');
              }}
              className={`flex-1 py-2 rounded ${
                tab === t ? 'bg-white shadow' : ''
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-3">

          {/* Username */}
          <input
            type="text"
            placeholder="Username"
            value={form.username}
            onChange={(e) => update('username', e.target.value)}
            className="w-full border p-2 rounded"
            required
          />

          {/* Password */}
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            className="w-full border p-2 rounded"
            required
          />

          {/* Role (register only) */}
          {tab === 'register' && (
            <select
              value={form.role}
              onChange={(e) => update('role', e.target.value)}
              className="w-full border p-2 rounded"
            >
              <option value="receptionist">Receptionist</option>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
            </select>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-2 rounded"
          >
            {tab === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

      </div>
    </div>
  );
}