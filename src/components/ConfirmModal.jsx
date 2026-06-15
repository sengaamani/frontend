export default function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <div 
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-[fadeIn_0.2s]"
      onClick={onCancel}
    >
      <div 
        className="bg-white border border-gray-200 rounded-2xl p-7 w-full max-w-md shadow-xl shadow-gray-200/50 animate-[scaleIn_0.3s_ease]"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center">
          {/* Soft Alert Warning Circle Icon */}
          <div className="w-14 h-14 rounded-full bg-rose-50 flex items-center justify-center mx-auto mb-4 border border-rose-100">
            <i className="fa-solid fa-triangle-exclamation text-2xl text-rose-500"></i>
          </div>
          
          {/* Typography */}
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            {title || 'Confirm Deletion'}
          </h3>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            {message}
          </p>
          
          {/* Action Action Buttons Grid */}
          <div className="flex gap-3 justify-center">
            <button 
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors cursor-pointer"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button 
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm shadow-rose-100 transition-colors flex items-center gap-2 cursor-pointer"
              onClick={onConfirm}
            >
              <i className="fa-solid fa-trash text-xs"></i> Delete Record
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.97) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
      `}</style>
    </div>
  );
}