import { useEffect, useState } from 'react';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = { name: '', age: '', phone: '' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = () => API.get('/patients').then(r => setPatients(r.data));
  useEffect(() => { load(); }, []);

  const filtered = patients.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search)
  );

  const handleEdit = (patient) => {
    setForm({ name: patient.name, age: patient.age, phone: patient.phone });
    setEditing(patient._id);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { name: form.name.trim(), age: parseInt(form.age), phone: form.phone.trim() };
    try {
      if (editing) {
        await API.put('/patients/' + editing, data);
        window.__toast?.('Patient updated successfully');
      } else {
        await API.post('/patients', data);
        window.__toast?.('Patient registered successfully');
      }
      setEditing(null);
      setForm(emptyForm);
      load();
    } catch (err) {
      window.__toast?.(err.message || 'Error saving patient', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await API.delete('/patients/' + confirmDelete._id);
      window.__toast?.('Patient deleted successfully');
      setConfirmDelete(null);
      load();
    } catch (err) {
      window.__toast?.(err.message || 'Error deleting', 'error');
      setConfirmDelete(null);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';

  if (editing !== null) {
    const isEdit = !!editing;
    return (
      <div className="max-w-lg">
        <button 
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm transition-colors mb-5 cursor-pointer" 
          onClick={() => { setEditing(null); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-arrow-left text-xs"></i> Back to Database
        </button>
        
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-5">
            {isEdit ? 'Modify Admission Records' : 'Register New Patient Profile'}
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Full Name</label>
              <input 
                type="text" 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                value={form.name}
                onChange={e => setForm(p => ({...p, name: e.target.value}))} 
                placeholder="Enter patient name" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Age</label>
              <input 
                type="number" 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                min="0" 
                max="150" 
                value={form.age}
                onChange={e => setForm(p => ({...p, age: e.target.value}))} 
                placeholder="Enter age" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Phone</label>
              <input 
                type="tel" 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                required 
                pattern="[0-9]{10}" 
                value={form.phone}
                onChange={e => setForm(p => ({...p, phone: e.target.value}))} 
                placeholder="10-digit phone number" 
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {isEdit ? 'Update Details' : 'Register Intake'}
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
          message={`Are you sure you want to delete "${confirmDelete.name}"? This action cannot be undone.`}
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
            placeholder="Search patients..."
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <button 
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-100 transition-colors cursor-pointer" 
          onClick={() => { setEditing(''); setForm(emptyForm); }}
        >
          <i className="fa-solid fa-plus text-xs"></i> Add Patient
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Name</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Age</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Phone</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Registered</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(p => (
                <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 text-sm font-semibold text-gray-900">{p.name}</td>
                  <td className="p-4 text-sm text-gray-600 font-medium">{p.age} Yrs</td>
                  <td className="p-4 text-sm text-gray-500 tracking-wide">{p.phone}</td>
                  <td className="p-4 text-sm text-gray-400 font-medium">{formatDate(p.createdAt)}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 flex items-center justify-center hover:bg-gray-50 hover:text-gray-900 shadow-xs transition-colors cursor-pointer" 
                        onClick={() => handleEdit(p)}
                      >
                        <i className="fa-solid fa-pen text-xs"></i>
                      </button>
                      <button 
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
            <i className="fa-solid fa-inbox text-3xl mb-2 block text-gray-300"></i>
            <p className="text-sm font-medium">No patient files found matching filters</p>
          </div>
        )}
      </div>
    </div>
  );
}