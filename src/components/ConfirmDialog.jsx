import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ title = 'Are you absolutely sure?', message, onConfirm, onCancel }) {
  return (
    <div 
      id="confirm-overlay"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div 
        id="confirm-box"
        class="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full border border-gray-100 animate-in fade-in"
      >
        <div class="flex items-start gap-4">
          <div class="bg-rose-50 p-2.5 rounded-full shrink-0">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <h4 id="confirm-title" class="text-gray-900 font-semibold text-lg">{title}</h4>
            <p id="confirm-message" class="text-sm text-gray-500 mt-2 leading-relaxed">{message}</p>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 mt-6">
          <button 
            type="button" 
            onClick={onCancel}
            class="px-4 py-2 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors pointer"
            id="confirm-cancel-btn"
          >
            Cancel
          </button>
          <button 
            type="button" 
            onClick={onConfirm}
            class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition-colors pointer"
            id="confirm-action-btn"
          >
            Delete Record
          </button>
        </div>
      </div>
    </div>
  );
}
