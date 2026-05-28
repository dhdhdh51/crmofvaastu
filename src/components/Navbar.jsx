import { useState, useEffect, useRef } from 'react';
import { Bell, User, CheckCircle2 } from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';

export default function Navbar({ title }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch notifications on mount
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data || []);
    } catch (err) {
      console.warn('Could not load notifications:', err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 45 secs
    const timer = setInterval(fetchNotifications, 45000);
    return () => clearInterval(timer);
  }, []);

  // Listen to clicks outside the notification bell element
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setShowNotifDropdown(false);
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => n.is_read === 0).length;

  return (
    <header 
      id="navbar-header"
      class="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-xs select-none w-full shrink-0"
    >
      {/* Dynamic Header Page title */}
      <h2 id="navbar-page-title" class="font-bold text-lg md:text-xl text-[#800000] capitalize tracking-wide select-none">
        {title || 'Overview'}
      </h2>

      {/* Action controls items */}
      <div id="navbar-controls" class="flex items-center gap-4">
        {/* Notifications Bell */}
        <div id="notifications-bell-wrapper" ref={dropdownRef} class="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            class="p-2 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-500 hover:text-[#800000] relative transition-colors cursor-pointer"
            id="notif-bell-btn"
          >
            <Bell class="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span 
                id="notif-badge-indicator"
                class="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-600 text-white border-2 border-white rounded-full flex items-center justify-center text-[9px] font-black"
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown panel */}
          {showNotifDropdown && (
            <div 
              id="notif-dropdown-drawer"
              class="absolute right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 w-80 py-2 origin-top-right z-50 animate-in fade-in"
            >
              <div id="notif-dropdown-header" class="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
                <span class="text-xs font-bold text-[#800000]">System Alerts</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    class="text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
                    id="mark-all-read-btn"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    <span>Clear Alerts</span>
                  </button>
                )}
              </div>
              <div id="notif-scroll-body" class="max-h-64 overflow-y-auto divide-y divide-gray-50">
                {notifications.length === 0 ? (
                  <p id="notif-empty-text" class="px-4 py-8 text-center text-xs text-gray-400 font-medium select-none">
                    No active notifications.
                  </p>
                ) : (
                  notifications.map((notif, index) => (
                    <div 
                      key={index} 
                      class={`px-4 py-2.5 text-xs hover:bg-gray-50 transition-colors flex flex-col gap-1 ${notif.is_read === 0 ? 'bg-amber-50/40 font-bold' : ''}`}
                    >
                      <p class="text-gray-700 leading-relaxed">{notif.message}</p>
                      <span class="text-[9px] text-gray-400 font-medium">
                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User initials block */}
        {user && (
          <div id="navbar-avatar-card" class="flex items-center gap-2 select-none border-l border-gray-100 pl-4">
            <div id="avatar-initials-badge" class="w-8.5 h-8.5 rounded-full bg-gradient-to-br from-[#800000] to-[#5a0000] text-white flex items-center justify-center font-black text-xs shadow-md border border-[#D4AF37]/20 uppercase select-none cursor-pointer hover:opacity-95 transition-opacity">
              {user.first_name?.[0]}{user.last_name?.[0]}
            </div>
            <div id="avatar-credentials-block" class="hidden sm:flex flex-col">
              <span id="user-initials-name" class="text-xs font-bold text-gray-800 uppercase leading-none">{user.first_name} {user.last_name}</span>
              <span id="user-initials-role" class="text-[9px] text-[#D4AF37] font-extrabold uppercase tracking-wider mt-0.5">{user.role_name}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
