import { useEffect, useState } from 'react';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = { name: '', specialization: '' };
const SPECIALIZATIONS = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'Pediatrics', 
  'General Medicine', 'ENT', 'Ophthalmology', 'Psychiatry', 'Radiology'
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  // FIXED: Sync data fetching to prevent calculation flicker
  const load = async () => {
    try {
      const [doctorsRes, appointmentsRes] = await Promise.all([
        API.get('/doctors'),
        API.get('/appointments')
      ]);
      setDoctors(doctorsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (err) {
      window.__toast?.(err.message || 'Failed to fetch directory resources', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    load(); 
  }, []);

  const filtered = doctors.filter(d =>
    !search || 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  // Accounts for population variations (objects vs string IDs)
  const getApptCount = (docId) => {
    return appointments.filter(a => a.doctorId?._id === docId || a.doctorId === docId).length;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { name: form.name.trim(), specialization: form.specialization };
    try {
      if (editing) { 
        await API.put('/doctors/' + editing, data); 
        window.__toast?.('Doctor profile updated successfully'); 
      } else { 
        await API.post('/doctors', data); 
        window.__toast?.('Doctor registered successfully'); 
      }
      setEditing(null); 
      setForm(emptyForm); 
      load();
    } catch (err) { 
      // Extracts backend response error message string safely
      const errMsg = err.response?.data?.message || err.message || 'Error occurred';
      window.__toast?.(errMsg, 'error'); 
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await API.delete('/doctors/' + confirmDelete._id);
      window.__toast?.('Doctor profile removed'); 
      setConfirmDelete(null); 
      load();
    } catch (err) { 
      // Capture appointment count safety rules thrown by backend
      const errMsg = err.response?.data?.message || err.message || 'Delete restriction error';
      window.__toast?.(errMsg, 'error'); 
      setConfirmDelete(null); 
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-gray-500 text-sm font-medium">
        <i className="fa-solid fa-circle-notch animate-spin mr-2 text-emerald-500"></i> Loading Directory...
      </div>
    );
  }

  if (editing !== null) {
    const isEdit = !!editing;
    return (
      <div className="max-w-lg">
        <button 
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm transition-colors mb-5 cursor-pointer" 
          onClick={() => { setEditing(null); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-arrow-left text-xs"></i> Back to Directory
        </button>
        
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-5">{isEdit ? 'Edit Profile Details' : 'Register New Doctor'}</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Doctor Name</label>
              <input 
                type="text" 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.name}
                onChange={e => setForm(p => ({...p, name: e.target.value}))} 
                placeholder="Dr. Full Name" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Specialization</label>
              <select 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.specialization}
                onChange={e => setForm(p => ({...p, specialization: e.target.value}))}
              >
                <option value="">Select specialization</option>
                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {isEdit ? 'Update Details' : 'Add Profile'}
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
      {confirmDelete && (
        <ConfirmModal 
          message={`Delete "${confirmDelete.name}"? Linked appointments will be affected.`}
          onConfirm={handleDelete} 
          onCancel={() => setConfirmDelete(null)} 
        />
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input 
            type="text" 
            className="w-full bg-white border border-gray-200 text-gray-800 pl-10 pr-4 py-2 rounded-xl text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
            placeholder="Search doctors..."
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <button 
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-100 transition-colors cursor-pointer" 
          onClick={() => { setEditing(''); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-plus text-xs"></i> Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(d => (
          <div key={d._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm group hover:shadow-md hover:border-emerald-500/40 transition-all relative">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center text-base font-bold">
                {d.name ? d.name.split(' ').pop()[0] : 'D'}
              </div>
              
              <div className="flex gap-1.5 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 flex items-center justify-center hover:bg-gray-50 hover:text-gray-900 shadow-xs transition-colors cursor-pointer" 
                  onClick={() => { setEditing(d._id); setForm({ name: d.name, specialization: d.specialization }); }}
                >
                  <i className="fa-solid fa-pen text-xs"></i>
                </button>
                <button 
                  className="w-8 h-8 rounded-lg border border-transparent bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 shadow-xs transition-colors cursor-pointer" 
                  onClick={() => setConfirmDelete(d)}
                >
                  <i className="fa-solid fa-trash text-xs"></i>
                </button>
              </div>
            </div>
            
            <h4 className="font-bold text-gray-900 text-base mb-0.5">{d.name}</h4>
            <p className="text-sm text-emerald-600 font-semibold mb-4">{d.specialization}</p>
            
            <div className="pt-3 border-t border-gray-100 text-xs text-gray-400 font-medium flex items-center gap-1.5">
              <i className="fa-solid fa-calendar-check text-emerald-500"></i>
              <span>{getApptCount(d._id)} active appointments</span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl text-center py-12 text-gray-400 shadow-sm">
          <i className="fa-solid fa-user-doctor text-3xl mb-2 block text-gray-300"></i>
          <p className="text-sm font-medium">No doctors found matching search parameters</p>
        </div>
      )}
    </div>
  );
}