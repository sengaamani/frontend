import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import API from '../api/axios';

export default function Reports() {
  const location = useLocation();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [bill, setBill] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState('');

  const load = () => {
    API.get('/patients').then(r => setPatients(Array.isArray(r.data) ? r.data : []));
    API.get('/appointments').then(r => setAppointments(Array.isArray(r.data) ? r.data : []));
    API.get('/payments').then(r => setPayments(Array.isArray(r.data) ? r.data : []));
    API.get('/doctors').then(r => setDoctors(Array.isArray(r.data) ? r.data : []));
  };
  
  useEffect(() => { load(); }, []);

  // Listen for navigation parameters passing down patient IDs globally
  useEffect(() => {
    const pid = sessionStorage.getItem('billPatientId');
    if (pid && payments.length > 0) {
      setSelectedPatient(pid);
      sessionStorage.removeItem('billPatientId');
      generateBill(pid);
    }
  }, [payments.length]);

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

  const generateBill = async (patientId) => {
    if (!patientId) { window.__toast?.('Please select a patient', 'error'); return; }
    setSelectedPatient(patientId);
    try {
      const res = await API.get('/reports/bill/' + patientId);
      setBill(res.data);
      setTimeout(() => document.getElementById('billSection')?.scrollIntoView({ behavior: 'smooth' }), 100);
      window.__toast?.('Bill generated successfully');
    } catch (err) { window.__toast?.(err.message || 'Error structuralizing bill components', 'error'); }
  };

  const completedCount = appointments.filter(a => a.status === 'Completed').length;
  const scheduledCount = appointments.filter(a => a.status === 'Scheduled').length;
  const cancelledCount = appointments.filter(a => a.status === 'Cancelled').length;
  const totalRevenue = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
        
     
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs h-full flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <i className="fa-solid fa-receipt text-emerald-600"></i> Generate Patient Invoice
            </h3>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Select Target Patient</label>
              <select 
                className="w-full bg-gray-50 border border-gray-200 text-gray-800 p-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all" 
                value={selectedPatient} 
                onChange={e => { setSelectedPatient(e.target.value); setBill(null); }}
              >
                <option value="">Choose a registered patient profile</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.phone || 'No Phone'})</option>)}
              </select>
            </div>
          </div>
          <button 
            type="button" 
            className="w-full mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            onClick={() => generateBill(selectedPatient)}
          >
            <i className="fa-solid fa-file-invoice text-xs"></i> Compile Invoice Statement
          </button>
        </div>

        {/* Quick Statistical Reports Board Overview */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <i className="fa-solid fa-chart-simple text-amber-500"></i> Operation Statistics Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Enrolled Patients', val: patients.length, color: 'text-gray-900 bg-gray-50' },
              { label: 'Total Booking Records', val: appointments.length, color: 'text-gray-900 bg-gray-50' },
              { label: 'Completed Visits', val: completedCount, color: 'text-emerald-700 bg-emerald-50 border border-emerald-100' },
              { label: 'Scheduled / Pending', val: scheduledCount, color: 'text-sky-700 bg-sky-50 border border-sky-100' },
              { label: 'Cancelled Engagements', val: cancelledCount, color: 'text-rose-700 bg-rose-50 border border-rose-100' },
            ].map((card, i) => (
              <div key={i} className={`p-4 rounded-xl flex flex-col justify-between ${card.color}`}>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">{card.label}</span>
                <span className="text-xl font-black tracking-tight">{card.val}</span>
              </div>
            ))}
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex flex-col justify-between shadow-xs col-span-2 md:col-span-1">
              <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider block mb-1">Gross Cumulative Income</span>
              <span className="text-xl font-black tracking-tight">RWF {totalRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Department-wise Aggregate Metrics Data Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden no-print">
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <i className="fa-solid fa-stethoscope text-emerald-600"></i> Department-wise Medical Revenue Analysis
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Specialty / Department</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Assigned Physician</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total Bookings</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Completed Sessions</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Settled Revenue Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {doctors.map(d => {
                const docAppts = appointments.filter(a => {
                  const id = typeof a.doctorId === 'object' ? a.doctorId?._id : a.doctorId;
                  return String(id) === String(d._id);
                });
                const done = docAppts.filter(a => a.status === 'Completed');
                const rev = payments.filter(p => {
                  const paymentApptId = typeof p.appointmentId === 'object' ? p.appointmentId?._id : p.appointmentId;
                  return done.some(a => String(a._id) === String(paymentApptId));
                }).reduce((s, p) => s + (Number(p.amount) || 0), 0);

                return (
                  <tr key={d._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 text-sm font-bold text-emerald-700">{d.specialization || 'General'}</td>
                    <td className="p-4 text-sm font-semibold text-gray-900">Dr. {d.name}</td>
                    <td className="p-4 text-sm font-medium text-gray-500">{docAppts.length}</td>
                    <td className="p-4 text-sm">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                        {done.length} Done
                      </span>
                    </td>
                    <td className="p-4 text-sm font-bold text-gray-900 text-right">RWF {rev.toLocaleString('en-IN')}</td>
                  </tr>
                );
              })}
              {doctors.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-400 text-sm font-medium">
                    No active staff configurations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3: Formatted Rendered Patient Invoice Panel */}
      {bill && (
        <div id="billSection" className="space-y-4 print:m-0 print:p-0">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-md print:border-0 print:shadow-none print:p-0 max-w-3xl mx-auto">
            {/* Invoice Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-100 pb-6 mb-6 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center print:hidden">
                    <i className="fa-solid fa-heart-pulse text-white text-sm"></i>
                  </div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">MedCore Hospital System</h2>
                </div>
                <p className="text-xs text-gray-400 font-medium leading-relaxed">
                  123 Health Avenue, Medical District, ND<br />
                  Phone: +91 11 2345 6789 | GSTIN: 07AABCM1234A1Z5
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="inline-flex px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-wider mb-2 print:border print:border-gray-300">
                  Tax Invoice
                </span>
                <p className="text-xs text-gray-500 font-medium">Invoice ID: <strong className="text-gray-900">INV-{String(bill.patient?._id || Date.now()).slice(-6).toUpperCase()}</strong></p>
                <p className="text-xs text-gray-500 font-medium">Statement Date: <strong className="text-gray-900">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></p>
              </div>
            </div>

            {/* Bill Info: Meta Grid details */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Patient Name</span>
                <span className="text-sm font-bold text-gray-900">{bill.patient?.name || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Contact Line</span>
                <span className="text-sm font-medium text-gray-700">{bill.patient?.phone || '—'}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Demographics</span>
                <span className="text-sm font-medium text-gray-700">Age: {bill.patient?.age || '—'} Yrs</span>
              </div>
            </div>

            {/* Invoice Table Grid */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-3 px-2 w-12">#</th>
                    <th className="py-3 px-2">Processing Date</th>
                    <th className="py-3 px-2">Particular Description</th>
                    <th className="py-3 px-2">Settlement Mode</th>
                    <th className="py-3 px-2 text-right">Settled Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bill.payments?.map((p, i) => (
                    <tr key={p._id} className="text-sm text-gray-700">
                      <td className="py-3.5 px-2 font-medium text-gray-400">{i + 1}</td>
                      <td className="py-3.5 px-2 font-medium">{new Date(p.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className="py-3.5 px-2 font-semibold text-gray-900">Hospitalization Consultation / Treatment Fee</td>
                      <td className="py-3.5 px-2 print:font-medium">{methodBadge(p.method)}</td>
                      <td className="py-3.5 px-2 text-right font-bold text-gray-900">₹{(p.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {(!bill.payments || bill.payments.length === 0) && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-gray-400 font-medium">No recorded outstanding transaction lines mapped.</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-gray-200">
                    <td colSpan={3} className="py-4"></td>
                    <td className="py-4 text-sm font-bold text-gray-500 text-right uppercase tracking-wider">Gross Total Paid:</td>
                    <td className="py-4 text-right text-lg font-black text-emerald-600">RWF {(bill.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Footer Notice details */}
            <div className="text-center text-xs text-gray-400 mt-8 pt-4 border-t border-gray-100 space-y-0.5">
              <p className="font-semibold text-gray-500">Thank you for choosing MedCore Hospital Operations. Wishing you steady recovery!</p>
              <p>This document is a certified, computer-generated transaction record. No authentic physical signature requirement applies.</p>
            </div>
          </div>

          {/* Actions Bar Configuration Container */}
          <div className="flex gap-3 justify-center no-print">
            <button 
              type="button" 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all cursor-pointer" 
              onClick={() => window.print()}
            >
              <i className="fa-solid fa-print"></i> Print Account Statement
            </button>
            <button 
              type="button" 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer" 
              onClick={() => setBill(null)}
            >
              <i className="fa-solid fa-xmark"></i> Dismiss Overview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}