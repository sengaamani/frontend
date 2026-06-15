import { useEffect, useState } from 'react';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = { patientId: '', appointmentId: '', amount: '', method: 'Cash', date: new Date().toISOString().split('T')[0] };

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [autoAppt, setAutoAppt] = useState(null);

  const load = () => {
    API.get('/payments')
      .then(r => setPayments(Array.isArray(r.data) ? r.data : []))
      .catch(err => window.__toast?.(err.message || 'Error loading payments', 'error'));
    API.get('/patients')
      .then(r => setPatients(Array.isArray(r.data) ? r.data : []))
      .catch(err => window.__toast?.(err.message || 'Error loading patients', 'error'));
    API.get('/appointments')
      .then(r => setAppointments(Array.isArray(r.data) ? r.data : []))
      .catch(err => window.__toast?.(err.message || 'Error loading appointments', 'error'));
  };

  useEffect(() => { load(); }, []);

  const getPatientName = (patient) => {
    if (!patient) return 'Unknown';
    if (typeof patient === 'object' && patient.name) return patient.name;
    return 'Unknown';
  };

  const extractId = (val) => {
    if (!val) return null;
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val._id) return val._id;
    return String(val);
  };

  const getDoctorName = (a) => {
    const doc = a.doctorId;
    if (!doc) return '';
    const name = typeof doc === 'object' ? doc.name : '';
    return name;
  };

  // Auto-select the most recent appointment when patient changes
  useEffect(() => {
    if (!form.patientId) {
      setAutoAppt(null);
      return;
    }

    const pid = form.patientId;
    const patientAppts = appointments
      .filter(a => extractId(a.patientId) === pid)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (patientAppts.length > 0) {
      const latest = patientAppts[0];
      setAutoAppt(latest);
      setForm(prev => ({ ...prev, appointmentId: latest._id }));
    } else {
      setAutoAppt(null);
      setForm(prev => ({ ...prev, appointmentId: '' }));
    }
  }, [form.patientId, appointments]);

  const methodBadge = (m) => {
    const maps = {
      Cash: 'bg-amber-50 text-amber-700 border-amber-200',
      Card: 'bg-sky-50 text-sky-700 border-sky-200',
      UPI: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Insurance: 'bg-purple-50 text-purple-700 border-purple-200'
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${maps[m] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
        {m}
      </span>
    );
  };

  const statusBadge = (s) => {
    const m = {
      Scheduled: 'bg-blue-50 text-blue-600 border-blue-200',
      Completed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-600 border-rose-200',
    };
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${m[s] || 'bg-gray-50 text-gray-500 border-gray-200'}`}>
        {s}
      </span>
    );
  };

  const filtered = (payments || []).filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return getPatientName(p.patientId).toLowerCase().includes(q) || (p.method || '').toLowerCase().includes(q);
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const total = filtered.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.patientId) {
      window.__toast?.('Please select a patient', 'error');
      return;
    }
    const data = {
      patientId: form.patientId,
      appointmentId: form.appointmentId || null,
      amount: parseFloat(form.amount),
      method: form.method,
      date: form.date,
    };
    try {
      await API.post('/payments', data);
      window.__toast?.('Payment recorded successfully');
      setShowForm(false);
      setForm(emptyForm);
      setAutoAppt(null);
      load();
    } catch (err) {
      window.__toast?.(err.message || 'Error processing request', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await API.delete('/payments/' + confirmDelete._id);
      window.__toast?.('Payment deleted');
      setConfirmDelete(null);
      load();
    } catch (err) {
      window.__toast?.(err.message || 'Error deleting', 'error');
      setConfirmDelete(null);
    }
  };

  const goBill = (patient) => {
    const id = typeof patient === 'object' ? patient?._id : patient;
    if (!id) return;
    sessionStorage.setItem('billPatientId', id);
    window.location.href = '/reports';
  };

  return (
    <div className="space-y-6">
      {confirmDelete && (
        <ConfirmModal
          message="Delete this payment record? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input
            type="text"
            className="w-full bg-white border border-gray-200 text-gray-800 pl-10 pr-4 py-2 rounded-xl text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            placeholder="Search payments..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-3 flex-wrap items-center w-full sm:w-auto">
          <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 shadow-xs text-sm font-medium text-gray-700">
            <span className="text-gray-400">Total:</span>
            <span className="font-bold text-emerald-600">RWF {total.toLocaleString('en-RW')}</span>
          </span>
          <button
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            onClick={() => { setShowForm(true); setForm(emptyForm); setAutoAppt(null); }}
          >
            <i className="fa-solid fa-plus text-xs"></i> New Payment
          </button>
        </div>
      </div>

      {/* Payment form */}
      {showForm && (
        <div className="bg-white border-2 border-emerald-500/30 rounded-2xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Record New Payment</h3>
            <button
              type="button"
              className="w-7 h-7 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center transition-colors cursor-pointer"
              onClick={() => { setShowForm(false); setAutoAppt(null); }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <form onSubmit={handleSave}>
            <div className="space-y-4">

              {/* Patient selector */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
                  Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  className="w-full bg-gray-50 border border-gray-200 text-gray-800 p-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all cursor-pointer"
                  required
                  value={form.patientId}
                  onChange={e => setForm(p => ({ ...p, patientId: e.target.value }))}
                >
                  <option value="">Select patient...</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.name} — {p.phone}</option>
                  ))}
                </select>
              </div>

              {/* Auto-selected appointment info — shown when a patient is picked */}
              {form.patientId && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Auto-selected Appointment</span>
                    {autoAppt && (
                      <button
                        type="button"
                        className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 underline cursor-pointer"
                        onClick={() => setForm(p => ({ ...p, appointmentId: '' }))}
                      >
                        Clear selection
                      </button>
                    )}
                  </div>

                  {autoAppt ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Date</span>
                        <p className="text-sm font-medium text-gray-800">
                          {new Date(autoAppt.date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Doctor</span>
                        <p className="text-sm font-medium text-gray-800">
                          {getDoctorName(autoAppt) || '—'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Status</span>
                        <div className="mt-0.5">{statusBadge(autoAppt.status || 'Scheduled')}</div>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Appointment ID</span>
                        <p className="text-sm font-mono text-gray-500">{(autoAppt._id || '').slice(-8).toUpperCase()}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      No appointments found for this patient
                    </p>
                  )}
                </div>
              )}

              {/* Amount, Method, Date row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
                    Amount (RWF) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-800 p-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                    required
                    min="1"
                    step="1"
                    value={form.amount}
                    onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
                    Method <span className="text-rose-500">*</span>
                  </label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 text-gray-800 p-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all cursor-pointer"
                    required
                    value={form.method}
                    onChange={e => setForm(p => ({ ...p, method: e.target.value }))}
                  >
                    {['Cash', 'Card', 'UPI', 'Insurance'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-800 p-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                    required
                    value={form.date}
                    onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <i className="fa-solid fa-check mr-2 text-xs"></i>Record Payment
                </button>
                <button
                  type="button"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => { setShowForm(false); setAutoAppt(null); }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Payments table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Patient</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Method</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(p => (
                <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 text-sm font-semibold text-gray-900">{getPatientName(p.patientId)}</td>
                  <td className="p-4 text-sm font-bold text-emerald-600">RWF {p.amount.toLocaleString('en-RW')}</td>
                  <td className="p-4 text-sm">{methodBadge(p.method)}</td>
                  <td className="p-4 text-sm text-gray-400 font-medium">
                    {new Date(p.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 flex items-center justify-center hover:bg-gray-50 hover:text-gray-900 shadow-xs transition-colors cursor-pointer"
                        onClick={() => goBill(p.patientId)}
                        title="Generate Bill"
                      >
                        <i className="fa-solid fa-receipt text-xs"></i>
                      </button>
                      <button
                        type="button"
                        className="w-8 h-8 rounded-lg border border-transparent bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 shadow-xs transition-colors cursor-pointer"
                        onClick={() => setConfirmDelete(p)}
                      >
                        <i className="fa-solid fa-trash text-xs"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white text-gray-400">
            <i className="fa-solid fa-receipt text-3xl mb-2 block text-gray-300"></i>
            <p className="text-sm font-medium">No payments found</p>
          </div>
        )}
      </div>
    </div>
  );
}