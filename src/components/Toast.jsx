import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, X, Info } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return;
    
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const bgClasses = {
    success: 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-md border-l-4',
    error: 'bg-rose-50 border-rose-500 text-rose-900 shadow-md border-l-4',
    info: 'bg-amber-50 border-amber-500 text-amber-900 shadow-md border-l-4'
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
    error: <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-amber-600 shrink-0" />
  };

  return (
    <div id="toast-banner" class={`fixed top-4 right-4 z-50 flex items-start gap-3 p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300 transform translate-y-0 ${bgClasses[type]}`}>
      {icons[type]}
      <div class="flex-1 text-sm font-medium pr-2">
        {message}
      </div>
      <button 
        onClick={onClose} 
        class="text-gray-400 hover:text-gray-800 transition-colors pointer shrink-0"
        id="toast-close-btn"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  );
}
