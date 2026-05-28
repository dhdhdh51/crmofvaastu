import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Flame, 
  Building2, 
  Clock, 
  Calendar, 
  CreditCard,
  Plus,
  ArrowRight,
  TrendingUp,
  MapPin
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Badge from '../components/Badge.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, leadsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/recent-leads')
        ]);
        setStats(statsRes.data);
        setRecentLeads(leadsRes.data || []);
      } catch (err) {
        console.warn('Could not compile dashboard analytics:', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <LoadingSpinner />;

  // Dynamic welcome wording
  const isSalesExec = user?.role_name === 'Sales Executive';

  const dashboardCards = [
    {
      title: 'Total Leads Registered',
      value: stats?.totalLeads ?? 0,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      desc: isSalesExec ? 'Your assigned portfolio' : 'Acre database catalog'
    },
    {
      title: 'Hot Leads',
      value: stats?.hotLeads ?? 0,
      icon: Flame,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      desc: 'High intent purchasing interest'
    },
    {
      title: 'Site Visits (This Month)',
      value: stats?.siteVisitsThisMonth ?? 0,
      icon: MapPin,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      desc: 'Active view schedule logs'
    },
    {
      title: 'Active Projects',
      value: stats?.activeProjects ?? 0,
      icon: Building2,
      color: 'text-[#800000]',
      bg: 'bg-rose-50/50',
      desc: 'Premium residential properties'
    },
    {
      title: 'Clocked Present (Today)',
      value: stats?.todayAttendance ?? 0,
      icon: Clock,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      desc: 'Check-in workspace logs'
    },
    {
      title: 'Pending Payroll Slips',
      value: stats?.pendingSalaries ?? 0,
      icon: CreditCard,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
      desc: 'Unpaid monthly calculations'
    }
  ];

  return (
    <div id="dashboard-layout-container" class="space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div 
        id="dashboard-welcome-banner"
        class="bg-white rounded-2xl border border-gray-100 shadow-custom p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div id="welcome-message-block">
          <h2 id="welcome-text-head" class="text-xl md:text-2xl font-extrabold text-[#800000] tracking-wide select-none">
            WELCOME BACK, {user?.first_name}!
          </h2>
          <p id="welcome-text-sub" class="text-sm text-gray-500 mt-1 font-semibold">
            VastuVeda system is operational. You are logged in with <span class="text-[#D4AF37] font-extrabold lowercase">{user?.role_name}</span> permissions.
          </p>
        </div>

        {/* Quick actions bar */}
        <div id="welcome-quick-actions" class="flex flex-wrap items-center gap-2 select-none">
          <Link
            to="/leads"
            class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-md pointer uppercase tracking-wider"
            id="quick-add-lead-btn"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Manage Leads</span>
          </Link>
          <Link
            to="/attendance"
            class="px-4 py-2 border border-[#800000] text-[#800000] hover:bg-[#800000] hover:text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 pointer uppercase tracking-wider"
            id="quick-punch-card-btn"
          >
            <Clock class="w-3.5 h-3.5" />
            <span>Punch Clock</span>
          </Link>
        </div>
      </div>

      {/* Grid count cards */}
      <div id="dashboard-analytics-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {dashboardCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div 
              key={idx} 
              id={`analytics-card-${idx}`}
              class="bg-white rounded-xl border border-gray-100 p-5 flex items-start justify-between shadow-custom relative overflow-hidden"
            >
              <div class="space-y-1">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">{card.title}</p>
                <h3 class="text-3xl font-black text-gray-900 leading-none py-1.5">{card.value}</h3>
                <p class="text-[10px] text-gray-400 font-semibold tracking-wide leading-none">{card.desc}</p>
              </div>
              <div class={`p-3 rounded-lg ${card.bg} ${card.color} shrink-0`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Modern Dashboard Widgets Section */}
      <div id="dashboard-widgets-row" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent leads table (widget size) */}
        <div id="recent-leads-widget" class="bg-white border border-gray-100 rounded-xl shadow-custom p-6 lg:col-span-2 space-y-4">
          <div class="flex items-center justify-between border-b border-gray-50 pb-3">
            <div class="flex items-center gap-2">
              <TrendingUp class="w-4.5 h-4.5 text-[#800000]" />
              <h4 class="font-bold text-gray-800 text-sm md:text-base uppercase tracking-wider select-none">Active Registered Leads</h4>
            </div>
            <Link 
              to="/leads" 
              class="text-xs text-[#800000] hover:text-[#D4AF37] font-bold flex items-center gap-1 hover:underline cursor-pointer"
              id="view-all-leads-link"
            >
              <span>Explore all</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </Link>
          </div>

          <div class="overflow-x-auto w-full">
            <table class="w-full text-left text-xs min-w-[500px] border-collapse">
              <thead>
                <tr class="text-gray-400 font-bold border-b border-gray-150 uppercase tracking-wide">
                  <th class="py-2.5">Name</th>
                  <th class="py-2.5">Contact Phone</th>
                  <th class="py-2.5">Target Project</th>
                  <th class="py-2.5">Temperatures</th>
                  <th class="py-2.5 text-right">Registered</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50 text-gray-700">
                {recentLeads.length === 0 ? (
                  <tr>
                    <td colSpan="5" class="py-12 text-center text-gray-400 font-medium bg-white">
                      No active leads available.
                    </td>
                  </tr>
                ) : (
                  recentLeads.map((lead, index) => (
                    <tr key={index} class="hover:bg-gray-50/50 transition-colors">
                      <td class="py-3 font-semibold text-gray-900">{lead.name}</td>
                      <td class="py-3 font-medium">{lead.phone}</td>
                      <td class="py-3 font-semibold text-[#800000] capitalize">{lead.project_name || 'General Query'}</td>
                      <td class="py-3"><Badge value={lead.status} /></td>
                      <td class="py-3 text-right text-gray-400 font-medium">
                        {new Date(lead.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick action checklist widget */}
        <div id="quick-action-widget" class="bg-white border border-gray-100 rounded-xl shadow-custom p-6 space-y-4">
          <div class="border-b border-gray-50 pb-3">
            <h4 class="font-bold text-gray-800 text-sm md:text-base uppercase tracking-wider select-none">Operational Guide</h4>
          </div>
          <div class="space-y-3">
            <div 
              onClick={() => navigate('/attendance')} 
              class="p-4 border border-gray-100 rounded-xl hover:border-[#800000]/30 hover:bg-[#800000]/[0.01] transition-all cursor-pointer flex gap-3 text-xs"
              id="guide-attendance-card"
            >
              <div class="p-2.5 bg-emerald-50 rounded-lg shrink-0">
                <Clock class="w-4 h-4 text-emerald-600" />
              </div>
              <div class="space-y-1">
                <p class="font-bold text-gray-900 leading-tight">Daily Workspace Check In</p>
                <p class="text-gray-400 leading-normal font-medium">Clock in using dynamic coordinates maps checking before 9:30 AM.</p>
              </div>
            </div>

            <div 
              onClick={() => navigate('/leads')} 
              class="p-4 border border-gray-100 rounded-xl hover:border-[#800000]/30 hover:bg-[#800000]/[0.01] transition-all cursor-pointer flex gap-3 text-xs"
              id="guide-leads-card"
            >
              <div class="p-2.5 bg-rose-50 rounded-lg shrink-0">
                <Users class="w-4 h-4 text-rose-600" />
              </div>
              <div class="space-y-1">
                <p class="font-bold text-gray-900 leading-tight">Follow Up Logs</p>
                <p class="text-gray-400 leading-normal font-medium">Add, schedule, and evaluate client followups or schedule a site visit.</p>
              </div>
            </div>

            <div 
              onClick={() => navigate('/projects')} 
              class="p-4 border border-gray-100 rounded-xl hover:border-[#800000]/30 hover:bg-[#800000]/[0.01] transition-all cursor-pointer flex gap-3 text-xs"
              id="guide-projects-card"
            >
              <div class="p-2.5 bg-amber-50 rounded-lg shrink-0">
                <Building2 class="w-4 h-4 text-amber-600" />
              </div>
              <div class="space-y-1">
                <p class="font-bold text-gray-900 leading-tight">Property Listings Catalog</p>
                <p class="text-gray-400 leading-normal font-medium">Explore premium 3BHK, sky villas, and project inventories availability.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
