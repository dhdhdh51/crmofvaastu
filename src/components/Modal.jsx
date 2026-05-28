import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, children, onClose }) {
  // Keypress listeners to escape modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div 
      id="modal-overlay"
      class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs transition-opacity duration-200"
      onClick={onClose}
    >
      <div 
        id="modal-card"
        class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()} // Stop back clicks closing
      >
        {/* Header bar matching maroon / primary theme */}
        <div id="modal-header" class="bg-[#800000] text-white px-6 py-4 flex items-center justify-between border-b border-[#D4AF37]/30">
          <h3 id="modal-title" class="font-semibold text-lg tracking-wide">{title}</h3>
          <button 
            type="button"
            onClick={onClose} 
            class="text-white/85 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors pointer"
            id="modal-close-btn"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div id="modal-body" class="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
