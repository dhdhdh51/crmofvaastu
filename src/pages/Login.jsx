import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Key, Check } from 'lucide-react';
import useAuth from '../hooks/useAuth.js';
import Toast from '../components/Toast.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const showToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!employeeId || !password) {
      showToast('Both Employee ID and password are required', 'error');
      return;
    }

    setLoading(true);
    const res = await login(employeeId, password);
    setLoading(false);

    if (res.success) {
      showToast('Login successful. Loading dashboard...', 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } else {
      showToast(res.message || 'Invalid Employee ID or password', 'error');
    }
  };

  const handleApplyPreset = (id, pw) => {
    setEmployeeId(id);
    setPassword(pw);
    showToast(`Preset loaded: ${id}`, 'info');
  };

  return (
    <div 
      id="login-fluid-container"
      class="min-h-screen bg-[#F8F6F3] flex flex-col items-center justify-center p-4 selection:bg-[#800000] selection:text-white"
    >
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />

      {/* Main Login Frame */}
      <div 
        id="login-shadow-frame"
        class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
      >
        {/* Header container */}
        <div id="login-brand-header" class="bg-[#800000] text-white px-8 py-10 flex flex-col items-center border-b-4 border-[#D4AF37]">
          <div id="brand-logo" class="w-16 h-16 rounded-2xl bg-white/10 border-2 border-[#D4AF37] flex items-center justify-center shadow-lg font-black text-[#D4AF37] text-2xl tracking-widest select-none uppercase mb-4">
            VV
          </div>
          <h1 id="brand-title" class="text-2xl font-black tracking-widest uppercase text-[#D4AF37]">VastuVeda</h1>
          <p id="brand-subtitle" class="text-xs text-white/70 tracking-widest uppercase font-semibold mt-1">Realty CRM Platform</p>
        </div>

        {/* Credentials Form Box */}
        <form onSubmit={handleSubmit} class="p-8 space-y-5">
          <div id="employee-id-input-group" class="space-y-1.5">
            <label id="empl-id-label" class="text-xs font-bold text-gray-500 uppercase tracking-wider block">Employee ID</label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <User class="w-4 h-4" />
              </span>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="e.g. EMP001"
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-[#800000] focus:bg-white rounded-lg focus:outline-none transition-all placeholder:text-gray-400 font-medium text-sm"
                id="login-id-field"
              />
            </div>
          </div>

          <div id="password-input-group" class="space-y-1.5 cursor-text">
            <label id="pwd-label" class="text-xs font-bold text-gray-500 uppercase tracking-wider block">Security Password</label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock class="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-[#800000] focus:bg-white rounded-lg focus:outline-none transition-all placeholder:text-gray-400 font-medium text-sm"
                id="login-pwd-field"
              />
            </div>
          </div>

          {/* Action Trigger Button */}
          <button
            type="submit"
            disabled={loading}
            class="w-full py-3 bg-[#800000] hover:bg-[#680000] disabled:bg-gray-300 text-white font-bold rounded-lg transition-colors pointer shadow-lg flex items-center justify-center gap-2 mt-4 text-sm uppercase tracking-wider select-none"
            id="login-submit-btn"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Development Quick-log Seed Panel */}
        <div id="sandbox-seed-logs" class="bg-gray-100 border-t border-gray-200 px-6 py-5">
          <div class="flex items-center gap-1.5 text-xs font-bold text-[#800000] uppercase tracking-wider mb-2.5">
            <Key class="w-4 h-4 text-[#D4AF37]" />
            <span>Developer Login Seeding Options</span>
          </div>
          <div id="preset-buttons-grid" class="grid grid-cols-2 gap-2 text-[11px] text-gray-600 font-medium">
            <button
              onClick={() => handleApplyPreset('EMP001', 'admin123')}
              class="bg-white hover:bg-gray-50 border border-gray-200 py-1.5 px-2 rounded-lg cursor-pointer text-left flex items-center justify-between"
              type="button"
            >
              <span>Super Admin</span> <span class="text-gray-400 font-bold">EMP001</span>
            </button>
            <button
              onClick={() => handleApplyPreset('EMP002', 'admin123')}
              class="bg-white hover:bg-gray-50 border border-gray-200 py-1.5 px-2 rounded-lg cursor-pointer text-left flex items-center justify-between"
              type="button"
            >
              <span>Admin</span> <span class="text-gray-400 font-bold">EMP002</span>
            </button>
            <button
              onClick={() => handleApplyPreset('EMP003', 'hr123')}
              class="bg-white hover:bg-gray-50 border border-gray-200 py-1.5 px-2 rounded-lg cursor-pointer text-left flex items-center justify-between"
              type="button"
            >
              <span>HR Sneha</span> <span class="text-gray-400 font-bold">EMP003</span>
            </button>
            <button
              onClick={() => handleApplyPreset('EMP005', 'sales123')}
              class="bg-white hover:bg-gray-50 border border-gray-200 py-1.5 px-2 rounded-lg cursor-pointer text-left flex items-center justify-between"
              type="button"
            >
              <span>Sales Raj</span> <span class="text-gray-400 font-bold">EMP005</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
