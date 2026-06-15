export default function Toast({ toasts, onRemove }) {
  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    info: 'fa-circle-info'
  };
  const colors = {
    success: 'bg-white border-emerald-200 text-emerald-800 shadow-emerald-100/50',
    error: 'bg-white border-rose-200 text-rose-800 shadow-rose-100/50',
    info: 'bg-white border-sky-200 text-sky-800 shadow-sky-100/50'
  };
  const iconColors = {
    success: 'text-emerald-500',
    error: 'text-rose-500',
    info: 'text-sky-500'
  };

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border
            shadow-xl min-w-[320px] text-sm font-semibold
            ${colors[t.type]} animate-[slideIn_0.35s_ease]`}
        >
          <i className={`fa-solid ${icons[t.type]} text-base ${iconColors[t.type]}`}></i>
          <span className="flex-1 text-gray-800">{t.message}</span>
          <button 
            onClick={() => onRemove(t.id)} 
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from { opacity:0; transform:translateX(40px); }
          to { opacity:1; transform:translateX(0); }
        }
      `}</style>
    </div>
  );
}