const titles = {
  '/': 'Dashboard',
  '/patients': 'Patient Records',
  '/doctors': 'Doctor Directory',
  '/appointments': 'Appointment Scheduler',
  '/payments': 'Payment Ledger',
  '/reports': 'Reports & Billing'
};

export default function Header({ onMenuToggle }) {
  const path = window.location.pathname;

  return (
    <header className="h-16 border-b border-dark-800/60 bg-dark-850/80 backdrop-blur-sm
      flex items-center justify-between px-4 md:px-6 no-print sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <button
          className="md:hidden w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center text-gray-400"
          onClick={onMenuToggle}
        >
          <i className="fa-solid fa-bars"></i>
        </button>
        <h2 className="text-lg font-display font-semibold">{titles[path] || 'Dashboard'}</h2>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="text-xs text-gray-400 hidden sm:inline">Live</span>
      </div>
    </header>
  );
}