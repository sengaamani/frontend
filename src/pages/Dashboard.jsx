import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import StatCard from '../components/StatCard';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const chartFont = { family: 'DM Sans' };
const gridColor = 'rgba(42,58,82,0.3)';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    API.get('/reports/dashboard').then(r => setData(r.data)).catch(() => {});
    API.get('/appointments?limit=5').then(r => setAppointments(r.data.slice?.(0, 5) || r.data)).catch(() => []);
  }, []);

  if (!data) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const stats = [
    { label: 'Total Patients', value: data.totalPatients, icon: 'fa-hospital-user', iconColor: 'teal' },
    { label: 'Total Doctors', value: data.totalDoctors, icon: 'fa-user-doctor', iconColor: 'amber' },
    { label: 'Appointments', value: data.totalAppointments, icon: 'fa-calendar-check', iconColor: 'sky' },
    { label: 'Revenue', value: 'RWF ' + data.totalRevenue?.toLocaleString('en-IN'), icon: 'fa-money-bill-wave', iconColor: 'emerald' }
  ];

  const barData = {
    labels: months,
    datasets: [{
      label: 'Appointments',
      data: data.monthlyAppointments?.map(m => m.count) || [],
      backgroundColor: 'rgba(20,184,166,0.6)',
      borderColor: '#14b8a6',
      borderWidth: 1, borderRadius: 6, borderSkipped: false
    }]
  };

  const lineData = {
    labels: months,
    datasets: [{
      label: 'Revenue (₹)',
      data: data.monthlyRevenue?.map(m => m.total) || [],
      borderColor: '#f59e0b',
      backgroundColor: 'rgba(245,158,11,0.1)',
      fill: true, tension: 0.4,
      pointRadius: 4, pointBackgroundColor: '#f59e0b',
      pointBorderColor: '#162032', pointBorderWidth: 2
    }]
  };

  const specColors = ['#14b8a6','#f59e0b','#38bdf8','#f472b6','#a78bfa','#34d399','#fb923c','#818cf8'];
  const doughnutData = {
    labels: data.bySpecialization?.map(s => s.specialization) || [],
    datasets: [{
      data: data.bySpecialization?.map(s => s.count) || [],
      backgroundColor: specColors,
      borderColor: '#162032', borderWidth: 3
    }]
  };

  const chartOptions = (showGrid = true) => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#8899B0', font: { ...chartFont, size: 11 } }, grid: { display: false } },
      y: { ticks: { color: '#8899B0', font: { ...chartFont, size: 11 }, stepSize: 1 },
        grid: { color: showGrid ? gridColor : 'transparent' }, beginAtZero: true }
    }
  });

  const getPatientName = (p) => p?.name || (typeof p === 'string' ? 'Unknown' : 'Unknown');
  const getDoctorName = (d) => d?.name || (typeof d === 'string' ? 'Unknown' : 'Unknown');
  const statusBadge = (s) => {
    const m = { Scheduled: 'badge-teal', Completed: 'badge-green', Cancelled: 'badge-red' };
    return <span className={`badge ${m[s] || 'badge-teal'}`}>{s}</span>;
  };

  return (
    <div className="space-y-5">
    
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-sm font-display font-semibold mb-4">Monthly Appointments</h3>
          <div className="h-[200px]"><Bar data={barData} options={chartOptions()} /></div>
        </div>
        <div className="card">
          <h3 className="text-sm font-display font-semibold mb-4">Revenue Trend</h3>
          <div className="h-[200px]"><Line data={lineData} options={chartOptions(false)} /></div>
        </div>
      </div>

 
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="text-sm font-display font-semibold mb-4">By Specialization</h3>
          <div className="h-[220px]">
            <Doughnut data={doughnutData} options={{
              responsive: true, maintainAspectRatio: false, cutout: '65%',
              plugins: { legend: { position: 'bottom', labels: { color: '#8899B0', padding: 12, font: { size: 11, family: 'DM Sans' }, usePointStyle: true, pointStyleWidth: 8 } } }
            }} />
          </div>
        </div>

        <div className="card lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-display font-semibold text-slate-200">Recent Appointments</h3>
              <Link to="/appointments" className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1 transition-colors">
                View All <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </Link>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-display">
                    <th className="pb-3 pl-1">Patient</th>
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 pr-1 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300 font-sans">
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-10 text-slate-500 font-medium">
                        No recent appointments found in system database.
                      </td>
                    </tr>
                  ) : (
                    appointments.map(a => (
                      <tr key={a._id} className="hover:bg-slate-800/20 transition-colors group">
                        <td className="py-3 pl-1 font-medium text-slate-200 group-hover:text-brand-400 transition-colors">
                          {getPatientName(a.patientId)}
                        </td>
                        <td className="py-3 text-slate-400">
                          {getDoctorName(a.doctorId)}
                        </td>
                        <td className="py-3 text-slate-400">
                          {a.date ? new Date(a.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                        <td className="py-3 pr-1 text-right">
                          {statusBadge(a.status)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}