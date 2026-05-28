import { useState, useEffect } from 'react';
import { 
  MapPin, 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar, 
  User, 
  Building2, 
  MessageSquareCode,
  FileCheck2,
  X
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import DataTable from '../components/DataTable.jsx';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function SiteVisits() {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal triggers
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form Fields: Add
  const [leadId, setLeadId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [notes, setNotes] = useState('');

  // Form Fields: Edit
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [status, setStatus] = useState('Scheduled');
  const [feedback, setFeedback] = useState('');

  // Trash locking
  const [visitToDelete, setVisitToDelete] = useState(null);

  // Toast alerts
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadAllData = async () => {
    try {
      const [visitsRes, leadsRes, projectsRes, employeesRes] = await Promise.all([
        api.get('/site-visits'),
        api.get('/leads'),
        api.get('/projects'),
        api.get('/employees').catch(() => ({ data: [] }))
      ]);
      setVisits(visitsRes.data || []);
      setLeads(leadsRes.data || []);
      setProjects(projectsRes.data || []);
      setEmployees(employeesRes.data || []);
    } catch (err) {
      triggerToast('Could not compile site visit logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const clearAddForm = () => {
    setLeadId('');
    setProjectId('');
    setAssignedTo('');
    setVisitDate('');
    setNotes('');
  };

  const handleOpenEdit = (v) => {
    setSelectedVisit(v);
    setStatus(v.status || 'Scheduled');
    setFeedback(v.feedback || '');
    setShowEditModal(true);
  };

  // SCHEDULE VISIT
  const handleAddVisit = async (e) => {
    e.preventDefault();
    if (!leadId || !projectId || !assignedTo || !visitDate) {
      triggerToast('All asterisk parameters must be completed.', 'info');
      return;
    }

    try {
      await api.post('/site-visits', {
        lead_id: parseInt(leadId),
        project_id: parseInt(projectId),
        assigned_to: parseInt(assignedTo),
        visit_date: visitDate,
        notes
      });
      triggerToast('Site visit scheduled successfully.');
      setShowAddModal(false);
      clearAddForm();
      loadAllData();
    } catch (err) {
      triggerToast('Operational block scheduling site visit', 'error');
    }
  };

  // SAVE FEEDBACK & STATUS CHANGE
  const handleUpdateVisit = async (e) => {
    e.preventDefault();
    if (!selectedVisit) return;

    try {
      await api.put(`/site-visits/${selectedVisit.id}`, {
        status,
        feedback
      });
      triggerToast('Visit records audit finalized.');
      setShowEditModal(false);
      setSelectedVisit(null);
      setFeedback('');
      loadAllData();
    } catch (err) {
      triggerToast('Error saving visit log details', 'error');
    }
  };

  // TERMINATE LOGS
  const handleDeleteConfirm = async () => {
    if (!visitToDelete) return;
    try {
      await api.delete(`/site-visits/${visitToDelete.id}`);
      triggerToast('Visit scheduled log deleted.');
      setVisitToDelete(null);
      loadAllData();
    } catch (err) {
      triggerToast('Authorization locks forbid deleting visit records', 'error');
      setVisitToDelete(null);
    }
  };

  const columns = [
    {
      header: 'Prospective Client',
      accessor: 'lead_name',
      render: (row) => (
        <div class="flex flex-col">
          <span class="font-bold text-[#800000]">{row.lead_name}</span>
          <span class="text-[10px] text-gray-400 font-semibold">{row.lead_phone}</span>
        </div>
      )
    },
    {
      header: 'Assigned Property',
      accessor: 'project_name',
      render: (row) => (
        <div class="flex items-center gap-1.5 font-bold tracking-tight text-gray-700 capitalize">
          <Building2 class="w-3.5 h-3.5 text-gray-400" />
          <span>{row.project_name || 'General Tour'}</span>
        </div>
      )
    },
    {
      header: 'Sponsoring Executive',
      accessor: 'assigned_name',
      render: (row) => (
        <div class="flex items-center gap-1.5 text-xs text-gray-600 font-semibold block">
          <span class="w-2 h-2 rounded-full bg-[#D4AF37] shadow-sm"></span>
          <span>{row.assigned_name || 'No accompanying staff'}</span>
        </div>
      )
    },
    {
      header: 'Scheduled Date & Time',
      accessor: 'visit_date',
      render: (row) => {
        const dt = new Date(row.visit_date);
        return (
          <div class="flex items-center gap-2 text-xs font-bold text-gray-500">
            <Calendar class="w-3.5 h-3.5 text-[#800000]" />
            <span>{dt.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <Badge value={row.status} />
    },
    {
      header: 'Site Notes & Feedback',
      accessor: 'feedback',
      render: (row) => (
        <div class="max-w-xs text-xs">
          {row.feedback ? (
            <p class="text-emerald-700 font-semibold bg-emerald-50 px-2 py-1 rounded italic leading-relaxed border border-emerald-100">
              "{row.feedback}"
            </p>
          ) : row.notes ? (
            <p class="text-gray-500 font-medium italic truncate">
              Notes: "{row.notes}"
            </p>
          ) : (
            <span class="text-gray-400 italic">No notes logged</span>
          )}
        </div>
      )
    },
    {
      header: 'Operations',
      sortable: false,
      render: (row) => {
        const isSAdmin = user?.role_name === 'Super Admin' || user?.role_name === 'Admin';
        return (
          <div class="flex items-center gap-2 select-none">
            <button
              onClick={() => handleOpenEdit(row)}
              class="p-1 px-1.5 border border-gray-200 text-gray-500 hover:text-white hover:bg-[#800000] hover:border-transparent rounded font-bold text-xs flex items-center gap-1 pointer shadow-xs"
              id={`btn-edit-visit-${row.id}`}
            >
              <FileCheck2 class="w-3.5 h-3.5" />
              <span>Register Feedback</span>
            </button>
            {isSAdmin && (
              <button
                onClick={() => setVisitToDelete(row)}
                class="p-1 text-rose-500 hover:text-white hover:bg-rose-600 rounded border border-rose-100 cursor-pointer shadow-xs"
                id={`btn-delete-visit-${row.id}`}
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      }
    }
  ];

  const displayEmployees = employees.filter(emp => ['Sales Executive', 'Manager'].includes(emp.role_name));

  if (loading) return <LoadingSpinner />;

  return (
    <div id="sitevisits-view-body" class="space-y-6 animate-in fade-in duration-200">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
      
      {visitToDelete && (
        <ConfirmDialog
          title="Confirm scheduled visit cancelation"
          message={`Are you sure you want to terminate site visit logs for "${visitToDelete.lead_name}"?`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setVisitToDelete(null)}
        />
      )}

      {/* Title */}
      <div id="sitevisits-header" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div>
          <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider select-none">Site Visits Logs</h3>
          <p class="text-xs text-gray-400 font-semibold mt-1">Schedule and review property tours and buyers feedback logs</p>
        </div>
        <button
          onClick={() => { clearAddForm(); setShowAddModal(true); }}
          class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg transition-colors pointer flex items-center gap-1.5 shadow uppercase tracking-wider animate-bounce-short"
          id="schedule-tour-btn"
        >
          <Plus class="w-4 h-4" />
          <span>Schedule Visit</span>
        </button>
      </div>

      {/* Main DataTable panel */}
      <DataTable 
        columns={columns} 
        data={visits} 
        searchPlaceholder="Filter visit client, project, escorts executive name..." 
      />

      {/* SCHEDULE VISIT MODAL */}
      {showAddModal && (
        <Modal title="Schedule Realty Tour/Site Visit" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleAddVisit} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Prospect Client *</label>
                <select
                  required
                  value={leadId} onChange={(e) => setLeadId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- Associate Active Lead --</option>
                  {leads.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.phone})</option>
                  ))}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Target Venture Option *</label>
                <select
                  required
                  value={projectId} onChange={(e) => setProjectId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- Associate Venture --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.location})</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Accompanying Representative *</label>
                <select
                  required
                  value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- Accompanying Executive --</option>
                  {displayEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Visit Date & Hour *</label>
                <input
                  type="datetime-local" required
                  value={visitDate} onChange={(e) => setVisitDate(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Visit Objectives Instructions</label>
              <textarea
                value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Log logistics preferences, meeting coordinates highlights, transportation requirements..."
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowAddModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Schedule Tour
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* VISIT AUDITING/FEEDBACK MODAL */}
      {showEditModal && selectedVisit && (
        <Modal title={`Register Visit outcomes - ${selectedVisit.lead_name}`} onClose={() => setShowEditModal(false)}>
          <form onSubmit={handleUpdateVisit} class="space-y-4">
            <div id="outcome-modal-meta" class="p-4 bg-gray-50 border rounded-xl flex items-start gap-4">
              <div class="p-2 bg-[#800000] text-white rounded-xl shrink-0">
                <MapPin class="w-5 h-5" />
              </div>
              <div class="text-xs space-y-1 select-none">
                <p class="font-bold text-gray-800">Escorted tour of {selectedVisit.project_name}</p>
                <p class="text-gray-400 font-semibold">Scheduled Date: {new Date(selectedVisit.visit_date).toLocaleString()}</p>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Site Visit Outcome *</label>
              <select
                required
                value={status} onChange={(e) => setStatus(e.target.value)}
                class="w-full max-w-xs border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
              >
                <option value="Scheduled">Scheduled (Not yet toured)</option>
                <option value="Completed">Completed (Toured)</option>
                <option value="Cancelled">Cancelled (No-Show/No Interest)</option>
              </select>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Buyers Tour Feedback *</label>
              <textarea
                required
                value={feedback} onChange={(e) => setFeedback(e.target.value)}
                placeholder="Log flat layout likes/dislikes, proposed budget discounts, configuration negotiations, or followcontact timing..."
                rows="4"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowEditModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Save Outcomes
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
