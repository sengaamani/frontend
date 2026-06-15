import { useEffect, useState } from 'react';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = { patientId: '', doctorId: '', date: '', status: 'Scheduled' };
const today = new Date().toISOString().split('T')[0];

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = () => {
    API.get('/appointments').then(r => setAppointments(r.data));
    API.get('/patients').then(r => setPatients(r.data));
    API.get('/doctors').then(r => setDoctors(r.data));
  };
  useEffect(() => { load(); }, []);

  const getName = (obj) => obj?.name || (typeof obj === 'string' ? 'Unknown' : 'Unknown');
  const getSpec = (obj) => obj?.specialization || '';
  
  const statusBadge = (s) => {
    const badges = {
      Scheduled: 'bg-amber-50 text-amber-700 border-amber-200',
      Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badges[s] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
        {s}
      </span>
    );
  };

  const filtered = (appointments || []).filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return getName(a.patientId).toLowerCase().includes(q) || getName(a.doctorId).toLowerCase().includes(q) || (a.status||'').toLowerCase().includes(q);
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { patientId: form.patientId, doctorId: form.doctorId, date: form.date };
    if (editing) data.status = form.status;
    try {
      if (editing) { await API.put('/appointments/' + editing, data); window.__toast?.('Appointment updated'); }
      else { data.status = 'Scheduled'; await API.post('/appointments', data); window.__toast?.('Appointment scheduled'); }
      setEditing(null); setForm(emptyForm); load();
    } catch (err) { window.__toast?.(err.message || 'Error', 'error'); }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try { await API.delete('/appointments/' + confirmDelete._id); window.__toast?.('Appointment deleted'); setConfirmDelete(null); load(); }
    catch (err) { window.__toast?.(err.message || 'Error', 'error'); setConfirmDelete(null); }
  };

  if (editing !== null) {
    const isEdit = !!editing;
    return (
      <div className="max-w-lg">
        <button 
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm transition-colors mb-5 cursor-pointer" 
          onClick={() => { setEditing(null); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-arrow-left text-xs"></i> Back to Scheduler
        </button>
        
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-5">{isEdit ? 'Edit Appointment Details' : 'Schedule New Appointment'}</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Patient</label>
              <select 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.patientId}
                onChange={e => setForm(p => ({...p, patientId: e.target.value}))}
              >
                <option value="">Select patient</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Doctor</label>
              <select 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.doctorId}
                onChange={e => setForm(p => ({...p, doctorId: e.target.value}))}
              >
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Date</label>
              <input 
                type="date" 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.date} 
                min={today}
                onChange={e => setForm(p => ({...p, date: e.target.value}))} 
              />
            </div>
            {isEdit && (
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Status</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                  required 
                  value={form.status}
                  onChange={e => setForm(p => ({...p, status: e.target.value}))}
                >
                  {['Scheduled','Completed','Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {isEdit ? 'Update Entry' : 'Schedule Entry'}
              </button>
              <button 
                type="button" 
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer" 
                onClick={() => { setEditing(null); setForm(emptyForm); }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {confirmDelete && <ConfirmModal message="Delete this appointment? Linked payments will also be removed." onConfirm={handleDelete} onCancel={() => setConfirmDelete(null)} />}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input 
            type="text" 
            className="w-full bg-white border border-gray-200 text-gray-800 pl-10 pr-4 py-2 rounded-xl text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
            placeholder="Search appointments..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <button 
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-100 transition-colors cursor-pointer" 
          onClick={() => { setEditing(''); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-plus text-xs"></i> New Appointment
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Patient</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Doctor</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Specialization</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(a => (
                <tr key={a._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 text-sm font-semibold text-gray-900">{getName(a.patientId)}</td>
                  <td className="p-4 text-sm text-gray-600">{getName(a.doctorId)}</td>
                  <td className="p-4 text-sm text-gray-400">{getSpec(a.doctorId)}</td>
                  <td className="p-4 text-sm text-gray-600">{new Date(a.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</td>
                  <td className="p-4 text-sm">{statusBadge(a.status)}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 flex items-center justify-center hover:bg-gray-50 hover:text-gray-900 shadow-xs transition-colors cursor-pointer" 
                        onClick={() => {
                          setEditing(a._id);
                          setForm({ patientId: a.patientId?._id || a.patientId, doctorId: a.doctorId?._id || a.doctorId, date: a.date?.split('T')[0], status: a.status });
                        }}
                      >
                        <i className="fa-solid fa-pen text-xs"></i>
                      </button>
                      <button 
                        className="w-8 h-8 rounded-lg border border-transparent bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 shadow-xs transition-colors cursor-pointer" 
                        onClick={() => setConfirmDelete(a)}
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
            <i className="fa-solid fa-calendar-xmark text-3xl mb-2 block text-gray-300"></i>
            <p className="text-sm font-medium">No records found matching search filters</p>
          </div>
        )}
      </div>
    </div>
  );
}