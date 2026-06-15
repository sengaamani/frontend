import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', icon: 'fa-gauge-high', label: 'Dashboard' },
  { to: '/patients', icon: 'fa-hospital-user', label: 'Patients' },
  { to: '/doctors', icon: 'fa-user-doctor', label: 'Doctors' },
  { to: '/appointments', icon: 'fa-calendar-check', label: 'Appointments' },
 { to: '/payments', icon: 'fa-money-bill-wave', label: 'Payments' },
  { to: '/reports', icon: 'fa-chart-pie', label: 'Reports & Bills' }
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-xs z-[499] md:hidden" onClick={onClose} />
      )}

      <aside className={`fixed md:sticky top-0 left-0 z-[500] h-screen w-64 bg-white border-r border-gray-200
        flex flex-col flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(.4,0,.2,1)]
        ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>

        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-200">
              <i className="fa-solid fa-heart-pulse text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-none">MedCore</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1 block font-medium">Hospital System</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`
              }
            >
              <i className={`fa-solid ${link.icon} w-5 text-center text-[15px]`}></i>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-bold text-sm">
              {user?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate leading-none mb-0.5">{user?.username || 'Admin'}</p>
              <p className="text-[11px] text-gray-400 font-medium capitalize">{user?.role || 'admin'}</p>
            </div>
          </div>
          <button 
            className="w-full text-center text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer" 
            onClick={logout}
          >
            <i className="fa-solid fa-arrow-right-from-bracket text-xs"></i> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}