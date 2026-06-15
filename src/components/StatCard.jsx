export default function StatCard({ label, value, icon, iconColor }) {
  const bgMap = {
    teal: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border border-amber-100',
    sky: 'bg-sky-50 text-sky-600 border border-sky-100',
    emerald: 'bg-emerald-50 text-emerald-600 border border-emerald-100'
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-200/40 transition-all duration-200 relative overflow-hidden">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg mb-3 ${bgMap[iconColor] || bgMap.teal}`}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-0.5">{value}</p>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
    </div>
  );
}