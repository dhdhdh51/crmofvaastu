import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  Building2, 
  Users, 
  Clock, 
  MapPin, 
  CreditCard, 
  UserSquare2, 
  Settings as SettingsIcon, 
  LogOut, 
  LayoutDashboard,
  Menu,
  X
} from 'lucide-react';
import useAuth from '../hooks/useAuth.js';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  // Filter routes based on role clearance
  const role = user?.role_name || '';

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Leads Directory', path: '/leads', icon: Users },
    { name: 'Projects & Units', path: '/projects', icon: Building2 },
    { name: 'Site Visits', path: '/site-visits', icon: MapPin },
    { name: 'Attendance Hub', path: '/attendance', icon: Clock },
    // HR / Admin exclusive
    { name: 'Payroll Ledger', path: '/payroll', icon: CreditCard, roles: ['Super Admin', 'Admin', 'HR'] },
    { name: 'Employees & Admin', path: '/employees', icon: UserSquare2, roles: ['Super Admin', 'Admin', 'HR', 'Manager'] },
    // Super Admin exclusive
    { name: 'Settings Hub', path: '/settings', icon: SettingsIcon, roles: ['Super Admin'] }
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  const activeLinkStyle = ({ isActive }) => {
    return `flex items-center gap-3 px-4 py-3 mx-3 my-0.5 text-sm font-semibold transition-all rounded-xl ${
      isActive 
        ? 'bg-[#D4AF37] text-[#800000] shadow-md shadow-black/15 font-bold scale-[1.02]' 
        : 'text-white/75 hover:bg-white/5 hover:text-white'
    }`;
  };

  return (
    <>
      {/* Mobile Toggle Button Header */}
      <div id="mobile-toggle-header" class="md:hidden bg-[#800000] border-b border-[#D4AF37]/30 px-4 py-3.5 flex items-center justify-between text-white select-none shrink-0 w-full z-30 relative">
        <Link to="/dashboard" class="flex items-center gap-2">
          <span class="font-bold text-base uppercase tracking-wider text-[#D4AF37]">VASTUVEDA</span>
        </Link>
        <button 
          onClick={toggleSidebar} 
          class="p-1 cursor-pointer"
          id="sidebar-toggle-btn"
        >
          {isOpen ? <X class="w-6 h-6" /> : <Menu class="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside 
        id="sidebar-panel"
        class={`fixed md:sticky top-0 left-0 bg-[#800000] text-white w-64 h-full shrink-0 flex flex-col shadow-2xl z-40 md:z-10 transition-transform duration-300 transform 
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        {/* Header Branding Container */}
        <div id="sidebar-logo-container" class="px-5 py-6 border-b border-white/10 flex items-center justify-between gap-3 select-none shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#AA841C] flex items-center justify-center text-[#800000] font-black text-xl shadow-lg border border-white/15 select-none shrink-0">V</div>
            <Link to="/dashboard" class="flex flex-col">
              <span class="font-extrabold text-lg tracking-tight text-white uppercase leading-none">VastuVeda<span class="text-[#D4AF37] ml-0.5">CRM</span></span>
              <span class="text-[10px] text-white/50 tracking-widest font-semibold mt-1">REALTY ENGINE</span>
            </Link>
          </div>
          <button onClick={toggleSidebar} class="md:hidden text-white/80 hover:text-white cursor-pointer" id="sidebar-close-btn-mobile">
            <X class="w-5 h-5" />
          </button>
        </div>

        {/* Middle Navigation Items Drawer */}
        <nav id="sidebar-nav-container" class="flex-1 py-4 overflow-y-auto space-y-1">
          {navItems.map((item, index) => {
            if (item.roles && !item.roles.includes(role)) {
              return null;
            }
            return (
              <NavLink 
                key={index} 
                to={item.path} 
                className={activeLinkStyle}
                onClick={() => setIsOpen(false)} // close drawer on mobile tap
                id={`nav-item-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon class="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer User Profile Summary */}
        {user && (
          <div id="sidebar-user-footer" class="p-4 bg-transparent border-t border-white/5 flex flex-col shrink-0 mt-auto">
            <div class="bg-white/5 border border-white/10 rounded-2xl p-3">
              <div id="footer-user-row" class="flex items-center gap-3">
                <div id="user-avatar" class="w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#AA841C] text-[#800000] font-black flex items-center justify-center text-sm uppercase shadow-sm select-none shrink-0 border border-white/15">
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div id="user-credentials" class="flex-1 min-w-0 select-none">
                  <p id="user-display-name" class="text-xs font-bold truncate text-white uppercase">{user.first_name} {user.last_name}</p>
                  <p id="user-role-label" class="text-[10px] text-white/50 truncate font-semibold capitalize mt-0.5">{user.role_name}</p>
                </div>
              </div>
              <button
                onClick={logout}
                class="w-full mt-3 flex items-center justify-center gap-2 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-[11px] text-white/80 hover:text-white rounded-xl transition-all cursor-pointer font-semibold shadow-xs"
                id="sidebar-logout-btn"
              >
                <LogOut class="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          id="sidebar-backdrop"
          onClick={() => setIsOpen(false)} 
          class="md:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-xs"
        />
      )}
    </>
  );
}
