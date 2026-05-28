import { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  MapPin, 
  KeyRound, 
  Lock, 
  Save, 
  SlidersHorizontal,
  ShieldAlert,
  Building2
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import Toast from '../components/Toast.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Settings() {
  const { user } = useAuth();
  
  // Geofence states
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radius, setRadius] = useState('');
  const [loading, setLoading] = useState(true);

  // Security credentials states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Toast alerts
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadSettingsData = async () => {
    try {
      const res = await api.get('/settings');
      const data = res.data?.[0]; // fetch first configured row
      if (data) {
        setLat(String(data.office_lat));
        setLng(String(data.office_lng));
        setRadius(String(data.allowable_radius));
      }
    } catch (err) {
      triggerToast('Only Super Admin users can load configuration parameters', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  // UPDATE GEOFENCING RADIUS RULES
  const handleSaveGeofence = async (e) => {
    e.preventDefault();
    if (!lat || !lng || !radius) {
      triggerToast('All geofencing parameters must be populated', 'info');
      return;
    }

    try {
      await api.put('/settings', {
        office_lat: parseFloat(lat),
        office_lng: parseFloat(lng),
        allowable_radius: parseInt(radius)
      });
      triggerToast('HQ coordinates geofencing boundaries updated successfully.');
    } catch (err) {
      triggerToast('Error saving geofencing coordinates settings', 'error');
    }
  };

  // PASSWORD UPDATE LOGICS
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !passwordConfirm) {
      triggerToast('Please complete all security password credentials', 'info');
      return;
    }

    if (newPassword !== passwordConfirm) {
      triggerToast('The new password confirmation does not match.', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      await api.post('/auth/change-password', {
        old_password: oldPassword,
        new_password: newPassword
      });
      triggerToast('Security password customized successfully!');
      setOldPassword('');
      setNewPassword('');
      setPasswordConfirm('');
    } catch (err) {
      triggerToast(err.response?.data?.message || 'Verification of previous password failed', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div id="settings-view-body" class="space-y-6 animate-in fade-in duration-200 selection:bg-[#800000] selection:text-white">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />

      {/* Title */}
      <div id="settings-header" class="border-b border-gray-100 pb-4 select-none">
        <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider">Super Administrator Settings</h3>
        <p class="text-xs text-gray-400 font-semibold mt-1">Configure global HQ geofences and customize portal passwords accounts</p>
      </div>

      <div id="settings-grid" class="grid grid-cols-1 lg:grid-cols-2 gap-6 select-none font-semibold">
        
        {/* HQ COORDINATES GEOFENCING CARD */}
        <div id="geofencing-settings-form" class="bg-white border border-gray-100 rounded-xl shadow-custom p-6 space-y-4">
          <div class="flex items-center gap-2 border-b border-gray-50 pb-3">
            <SlidersHorizontal class="w-5 h-5 text-[#800000]" />
            <h4 class="font-extrabold text-gray-800 text-sm md:text-base uppercase tracking-wider">GEOFENCING COORDS</h4>
          </div>

          <form onSubmit={handleSaveGeofence} class="space-y-4 text-xs font-bold text-gray-400">
            <div id="geo-alert-note" class="p-3 bg-rose-50 border border-rose-100 rounded-lg text-[11px] text-rose-900 leading-relaxed flex gap-2 font-semibold">
              <ShieldAlert class="w-5 h-5 text-rose-600 shrink-0" />
              <p>Warning: Making severe adjustments to Noida HQ coordinates coordinates will prevent remote employees outside the revised boundaries from punching-in successfully.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="uppercase">HQ CENTER LATITUDE *</label>
                <input
                  type="number" step="any" required
                  value={lat} onChange={(e) => setLat(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-mono font-bold text-slate-800"
                />
              </div>
              <div class="space-y-1">
                <label class="uppercase">HQ CENTER LONGITUDE *</label>
                <input
                  type="number" step="any" required
                  value={lng} onChange={(e) => setLng(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-mono font-bold text-slate-800"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="uppercase">MAXIMUM RADIUS RANGE (METERS) *</label>
              <input
                type="number" required
                value={radius} onChange={(e) => setRadius(e.target.value)}
                placeholder="e.g. 500"
                class="w-full max-w-xs border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-slate-800"
              />
            </div>

            <div class="pt-2 select-none">
              <button
                type="submit"
                class="px-5 py-2.5 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-md hover:scale-[1.01] pointer uppercase tracking-wider"
                id="save-geofence-settings-btn"
              >
                <Save class="w-4 h-4" />
                <span>Save Geofence Rules</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECURITY PASSWORD CHANGE CARD */}
        <div id="security-reset-form" class="bg-white border border-gray-100 rounded-xl shadow-custom p-6 space-y-4">
          <div class="flex items-center gap-2 border-b border-gray-50 pb-3">
            <KeyRound class="w-5 h-5 text-amber-600" />
            <h4 class="font-extrabold text-gray-800 text-sm md:text-base uppercase tracking-wider">CHANGE PASSWORD</h4>
          </div>

          <form onSubmit={handleUpdatePassword} class="space-y-4 text-xs font-bold text-gray-400">
            <div class="space-y-1">
              <label class="uppercase">PREVIOUS/CURRENT PASSWORD *</label>
              <input
                type="password" required
                value={oldPassword} onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-slate-800"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="uppercase">NEW PASSWORD *</label>
                <input
                  type="password" required
                  value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-slate-800"
                />
              </div>
              <div class="space-y-1">
                <label class="uppercase">CONFIRM NEW PASSWORD *</label>
                <input
                  type="password" required
                  value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="••••••••"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-slate-800"
                />
              </div>
            </div>

            <div class="pt-2 select-none">
              <button
                type="submit"
                disabled={updatingPassword}
                class="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-md hover:scale-[1.01] pointer uppercase tracking-wider"
                id="reset-security-pwd-btn"
              >
                <Lock class="w-4 h-4" />
                <span>{updatingPassword ? 'Amending Account...' : 'Rewrite Password'}</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
