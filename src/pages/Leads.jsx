import { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  PhoneCall, 
  Upload, 
  Check, 
  Eye, 
  FileSpreadsheet, 
  PlusCircle, 
  UserPlus2, 
  Calendar,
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

export default function Leads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modal triggers
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFollowupAddModal, setShowFollowupAddModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showCSVModal, setShowCSVModal] = useState(false);

  // Active items mapping selection
  const [selectedLead, setSelectedLead] = useState(null);
  const [followupNotes, setFollowupNotes] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [histories, setHistories] = useState([]);

  // Form Fields state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [leadStatus, setLeadStatus] = useState('New');
  const [source, setSource] = useState('Website');
  const [notes, setNotes] = useState('');

  // CSV Drag state
  const [csvFile, setCsvFile] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);

  // Deletion locks
  const [leadToDelete, setLeadToDelete] = useState(null);

  // Toasts
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadAllData = async () => {
    try {
      const [leadsRes, projectsRes, employeesRes] = await Promise.all([
        api.get('/leads'),
        api.get('/projects'),
        api.get('/employees').catch(() => ({ data: [] })) // Sales exec might not see full directory, fallback to silent empty
      ]);
      setLeads(leadsRes.data || []);
      setProjects(projectsRes.data || []);
      setEmployees(employeesRes.data || []);
    } catch (err) {
      triggerToast('Error synchronizing database columns', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const clearForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setCity('');
    setProjectId('');
    setAssignedTo('');
    setLeadStatus('New');
    setSource('Website');
    setNotes('');
  };

  const handleOpenEdit = (lead) => {
    setSelectedLead(lead);
    setName(lead.name || '');
    setPhone(lead.phone || '');
    setEmail(lead.email || '');
    setCity(lead.city || '');
    setProjectId(lead.project_id || '');
    setAssignedTo(lead.assigned_to || '');
    setLeadStatus(lead.status || 'New');
    setSource(lead.source || 'Website');
    setNotes(lead.notes || '');
    setShowEditModal(true);
  };

  // Submit new lead
  const handleAddLead = async (e) => {
    e.preventDefault();
    if (!name || !phone || !city) {
      triggerToast('Name, phone and city parameters are required.', 'info');
      return;
    }

    try {
      await api.post('/leads', {
        name,
        phone,
        email,
        city,
        project_id: projectId || null,
        assigned_to: assignedTo || null,
        status: leadStatus,
        source,
        notes
      });
      triggerToast('Lead successfully registered.');
      setShowAddModal(false);
      clearForm();
      loadAllData();
    } catch (err) {
      triggerToast(err.response?.data?.message || 'Error recording lead', 'error');
    }
  };

  // Save modified lead
  const handleUpdateLead = async (e) => {
    e.preventDefault();
    if (!name || !phone || !city || !selectedLead) return;

    try {
      await api.put(`/leads/${selectedLead.id}`, {
        name,
        phone,
        email,
        city,
        project_id: projectId || null,
        assigned_to: assignedTo || null,
        status: leadStatus,
        source,
        notes
      });
      triggerToast('Lead profile modified successfully.');
      setShowEditModal(false);
      setSelectedLead(null);
      clearForm();
      loadAllData();
    } catch (err) {
      triggerToast('Operational block amending profile', 'error');
    }
  };

  // Delete matching lead
  const handleDeleteConfirm = async () => {
    if (!leadToDelete) return;
    try {
      await api.delete(`/leads/${leadToDelete.id}`);
      triggerToast('Lead permanently purged.');
      setLeadToDelete(null);
      loadAllData();
    } catch (err) {
      triggerToast('Insufficient permissions to delete leads', 'error');
      setLeadToDelete(null);
    }
  };

  // Add followup entry
  const handleAddFollowup = async (e) => {
    e.preventDefault();
    if (!followupNotes || !followupDate || !selectedLead) return;

    try {
      await api.post(`/leads/${selectedLead.id}/followup`, {
        notes: followupNotes,
        followup_date: followupDate
      });
      triggerToast('Follow-up record registered.');
      setFollowupNotes('');
      setFollowupDate('');
      setShowFollowupAddModal(false);
      loadAllData();
    } catch (err) {
      triggerToast('Error logging followup', 'error');
    }
  };

  // Open followups drawer list
  const handleOpenHistory = async (lead) => {
    setSelectedLead(lead);
    try {
      const res = await api.get(`/leads/${lead.id}/followups`);
      setHistories(res.data || []);
      setShowHistoryModal(true);
    } catch (err) {
      triggerToast('Could not fetch history log', 'error');
    }
  };

  // CSV Drag handlers
  const handleCsvDragOver = (e) => {
    e.preventDefault();
  };

  const handleCsvDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].name.endsWith('.csv')) {
      setCsvFile(files[0]);
    } else {
      triggerToast('Please upload a valid CSV template.', 'error');
    }
  };

  const handleCsvSelected = (e) => {
    const files = e.target.files;
    if (files.length > 0 && files[0].name.endsWith('.csv')) {
      setCsvFile(files[0]);
    }
  };

  // Bulk Upload logic
  const handleUploadCsv = async () => {
    if (!csvFile) return;
    setCsvUploading(true);

    const formData = new FormData();
    formData.append('file', csvFile);

    try {
      const res = await api.post('/leads/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      triggerToast(`CSV Upload complete! Inserted: ${res.data.inserted}, Skipped/Duplicates: ${res.data.skipped}`, 'success');
      setShowCSVModal(false);
      setCsvFile(null);
      loadAllData();
    } catch (err) {
      triggerToast('Invalid CSV format structure. Check columns mappings.', 'error');
    } finally {
      setCsvUploading(false);
    }
  };

  // Filter list by selected Status Pill
  const filteredLeads = selectedStatus === 'All' 
    ? leads 
    : leads.filter(l => l.status === selectedStatus);

  const isRoleAuthorizedForDelete = user?.role_name === 'Super Admin' || user?.role_name === 'Admin';
  const displayEmployees = employees.filter(emp => ['Sales Executive', 'Manager'].includes(emp.role_name));

  const columns = [
    {
      header: 'Prospect Name',
      accessor: 'name',
      render: (row) => (
        <div class="font-bold text-[#800000]">
          {row.name}
        </div>
      )
    },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Email ID', accessor: 'email', render: (row) => row.email || <span class="text-xs text-gray-400">N/A</span> },
    { header: 'Current City', accessor: 'city' },
    {
      header: 'Selected Project',
      accessor: 'project_name',
      render: (row) => (
        <span class="font-semibold text-gray-700 capitalize">
          {row.project_name || <span class="text-xs text-gray-450 italic font-normal">General Query</span>}
        </span>
      )
    },
    {
      header: 'Assigned Staff',
      accessor: 'assigned_name',
      render: (row) => (
        <span class="text-xs font-bold text-slate-600 block">
          {row.assigned_name || <span class="text-[11px] text-amber-600 font-bold px-1.5 py-0.5 bg-amber-50 rounded bg-opacity-70">Unassigned</span>}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <Badge value={row.status} />
    },
    {
      header: 'Operational Triggers',
      sortable: false,
      render: (row) => (
        <div class="flex items-center gap-1.5 select-none font-bold">
          <button
            onClick={() => handleOpenHistory(row)}
            class="p-1 px-1.5 bg-gray-50 border border-gray-100 rounded text-gray-500 hover:text-[#800000] hover:bg-gray-100 shadow-xs pointer text-xs flex items-center gap-1.5 font-bold"
            title="Follow-up history list"
            id={`btn-history-${row.id}`}
          >
            <Eye class="w-3.5 h-3.5 shrink-0" />
            <span>History</span>
          </button>
          
          <button
            onClick={() => { setSelectedLead(row); setShowFollowupAddModal(true); }}
            class="p-1 px-1.5 bg-orange-50 border border-orange-100 rounded text-amber-700 hover:bg-orange-150 shadow-xs pointer text-xs flex items-center gap-1.5 font-bold"
            title="Add followup advice"
            id={`btn-add-followup-${row.id}`}
          >
            <PlusCircle class="w-3.5 h-3.5" />
            <span>Log Call</span>
          </button>

          <button
            onClick={() => handleOpenEdit(row)}
            class="p-1.5 border border-gray-200 text-gray-500 hover:text-white hover:bg-gray-700 rounded transition-colors pointer"
            title="Edit details"
            id={`btn-edit-lead-${row.id}`}
          >
            <Edit2 class="w-3.5 h-3.5" />
          </button>

          {isRoleAuthorizedForDelete && (
            <button
              onClick={() => setLeadToDelete(row)}
              class="p-1.5 border border-gray-200 text-rose-500 hover:text-white hover:bg-rose-600 rounded transition-colors pointer"
              title="Delete record"
              id={`btn-delete-lead-${row.id}`}
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )
    }
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div id="leads-view-body" class="space-y-6 animate-in fade-in duration-200">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
      {leadToDelete && (
        <ConfirmDialog
          title="Confirm lead purging"
          message={`Are you sure you want to delete "${leadToDelete.name}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setLeadToDelete(null)}
        />
      )}

      {/* Headline & Actions Control Belt */}
      <div id="leads-view-headline" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider select-none">Client Leads Registry</h3>
        <div class="flex flex-wrap items-center gap-2 select-none">
          <button
            onClick={() => setShowCSVModal(true)}
            class="px-4 py-2 border-2 border-dashed border-[#800000]/40 text-[#800000] hover:bg-[#800000]/5 text-xs font-bold rounded-lg transition-colors pointer flex items-center gap-1.5 uppercase tracking-wider"
            id="csv-leads-import-btn"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>CSV Import</span>
          </button>
          
          <button
            onClick={() => { clearForm(); setShowAddModal(true); }}
            class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg shadow-md transition-colors pointer flex items-center gap-1.5 uppercase tracking-wider"
            id="add-lead-dialog-btn"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Lead Temperatures sorting buttons */}
      <div id="status-horizontal-filters" class="flex flex-wrap items-center gap-2 select-none border-b border-gray-100 pb-4">
        {['All', 'New', 'Hot', 'Warm', 'Cold', 'Closed'].map((temp) => (
          <button
            key={temp}
            onClick={() => setSelectedStatus(temp)}
            class={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all pointer ${
              selectedStatus === temp 
                ? 'bg-[#800000] border-[#800000] text-white' 
                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
            id={`filter-temp-${temp.toLowerCase()}`}
          >
            {temp} Leads
          </button>
        ))}
      </div>

      {/* Main DataTable panel */}
      <DataTable 
        columns={columns} 
        data={filteredLeads} 
        searchPlaceholder="Type client name, location, phone..." 
      />

      {/* ADD LEAD DIALOG MODAL */}
      {showAddModal && (
        <Modal title="Add Prospect Lead Form" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleAddLead} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Prospect Name *</label>
                <input
                  type="text" required
                  value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikram Adani"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Prospect Phone Number *</label>
                <input
                  type="text" required
                  value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9988776655"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Email ID Address</label>
                <input
                  type="email"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. vikram@example.com"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Home/Current City *</label>
                <input
                  type="text" required
                  value={city} onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Delhi"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Target Vastu Project</label>
                <select
                  value={projectId} onChange={(e) => setProjectId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- General Property Inquiries --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.location})</option>
                  ))}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Assign To Executive</label>
                <select
                  value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- Unassigned (Pool list) --</option>
                  {displayEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.role_name})</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Temperature Level</label>
                <select
                  value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="New">New Lead</option>
                  <option value="Hot">Hot Prospect</option>
                  <option value="Warm">Warm Prospect</option>
                  <option value="Cold">Cold</option>
                  <option value="Closed">Closed / Deal Done</option>
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Origin / Source</label>
                <input
                  type="text"
                  value={source} onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Google Ads, Walk-in, Website"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Client Requirements Memo</label>
              <textarea
                value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="List buyer budget limits, configuration choices, timing details here..."
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 select-none pt-2">
              <button
                type="button" onClick={() => setShowAddModal(false)}
                class="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] hover:bg-[#680000] text-white rounded-lg text-sm font-bold shadow pointer uppercase tracking-wider"
              >
                Add Prospect
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT LEAD DIALOG MODAL */}
      {showEditModal && selectedLead && (
        <Modal title={`Modify Prospect: ${selectedLead.name}`} onClose={() => setShowEditModal(false)}>
          <form onSubmit={handleUpdateLead} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Prospect Name *</label>
                <input
                  type="text" required
                  value={name} onChange={(e) => setName(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Prospect Phone *</label>
                <input
                  type="text" required
                  value={phone} onChange={(e) => setPhone(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Email Address</label>
                <input
                  type="email"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Current City *</label>
                <input
                  type="text" required
                  value={city} onChange={(e) => setCity(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Assigned Project</label>
                <select
                  value={projectId} onChange={(e) => setProjectId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- General Inquiries --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Reassign Representative</label>
                <select
                  value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="">-- Unassigned --</option>
                  {displayEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Status level</label>
                <select
                  value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="New">New</option>
                  <option value="Hot">Hot</option>
                  <option value="Warm">Warm</option>
                  <option value="Cold">Cold</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Source info</label>
                <input
                  type="text"
                  value={source} onChange={(e) => setSource(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Requirements Memo</label>
              <textarea
                value={notes} onChange={(e) => setNotes(e.target.value)}
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 select-none pt-2">
              <button
                type="button" onClick={() => setShowEditModal(false)}
                class="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] hover:bg-[#680000] text-white rounded-lg text-sm font-bold shadow pointer uppercase tracking-wider"
              >
                Save Amendments
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* LOG CALL / ADD FOLLOW-UP MODAL */}
      {showFollowupAddModal && selectedLead && (
        <Modal title={`Log Followup interaction - ${selectedLead.name}`} onClose={() => setShowFollowupAddModal(false)}>
          <form onSubmit={handleAddFollowup} class="space-y-4">
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Planned Re-contact Date *</label>
              <div class="relative max-w-xs">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <Calendar class="w-4 h-4" />
                </span>
                <input
                  type="date" required
                  value={followupDate} onChange={(e) => setFollowupDate(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Interaction Call Notes *</label>
              <textarea
                required
                value={followupNotes} onChange={(e) => setFollowupNotes(e.target.value)}
                placeholder="Log customer's response points, pricing feedback, specific units requests..."
                rows="4"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 select-none pt-2">
              <button
                type="button" onClick={() => setShowFollowupAddModal(false)}
                class="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] hover:bg-[#680000] text-white rounded-lg text-sm font-bold shadow pointer uppercase tracking-wider"
              >
                Log Call Advice
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* VIEW HISTORY LIST SLIDE MODAL */}
      {showHistoryModal && selectedLead && (
        <Modal title={`Follow-ups & Logging History: ${selectedLead.name}`} onClose={() => setShowHistoryModal(false)}>
          <div class="space-y-5">
            {/* Lead general characteristics */}
            <div id="history-lead-meta" class="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start justify-between text-xs select-none">
              <div>
                <p class="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Prospect Profile</p>
                <p class="font-bold text-gray-800 text-sm mt-1">{selectedLead.name} ({selectedLead.city})</p>
                <p class="text-gray-500 font-semibold mt-1">Phone: {selectedLead.phone} | Email: {selectedLead.email || '—'}</p>
              </div>
              <Badge value={selectedLead.status} />
            </div>

            {/* Histories stream lists */}
            <div id="history-log-stream" class="space-y-3">
              <h4 class="text-xs font-bold uppercase text-[#800000] tracking-widest select-none pb-1">Call Logs Track ({histories.length})</h4>
              {histories.length === 0 ? (
                <p class="text-gray-400 font-medium text-xs text-center p-8 bg-white border border-dashed rounded-lg">
                  No historical interactions have been recorded for this prospect yet.
                </p>
              ) : (
                <div class="relative border-l-2 border-[#800000]/10 pl-4 space-y-4 max-h-60 overflow-y-auto">
                  {histories.map((h, idx) => (
                    <div key={idx} class="relative space-y-1">
                      {/* Red badge node on trace */}
                      <span class="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-[#800000] border-2 border-white shadow"></span>
                      <div class="flex items-center justify-between text-xs font-bold text-gray-400 selection:bg-rose-50">
                        <span>Logged by: <span class="text-[#800000] uppercase font-extrabold">{h.logged_by}</span></span>
                        <span>Recontact: <span class="text-amber-700 font-bold">{new Date(h.followup_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span></span>
                      </div>
                      <p class="text-xs font-medium text-gray-700 leading-relaxed bg-gray-50 p-2.5 rounded border border-gray-100 italic">
                        "{h.notes}"
                      </p>
                      <span class="text-[10px] text-gray-400 block text-right">
                        Added: {new Date(h.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div class="flex select-none pt-2 justify-end">
              <button
                type="button" onClick={() => setShowHistoryModal(false)}
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-xs font-bold uppercase pointer select-none"
              >
                Close Logs
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* CSV BULK IMPORT MODAL */}
      {showCSVModal && (
        <Modal title="CSV Bulk Leads Import" onClose={() => setShowCSVModal(false)}>
          <div class="space-y-4">
            <p class="text-xs text-gray-500 font-medium leading-relaxed">
              Upload multiple prospects quickly using a standard CSV format. Your CSV file should have a header line mapping columns precisely in this layout:
            </p>
            <div class="w-full overflow-hidden rounded bg-[#F8F6F3] p-2 font-mono text-[10px] text-[#800000] font-bold select-all whitespace-nowrap">
              Name, Phone, Email, City, Status, Source, Notes
            </div>

            {/* Drag and Drop Container */}
            <div
              onDragOver={handleCsvDragOver}
              onDrop={handleCsvDrop}
              onClick={() => document.getElementById('csv-picker-element').click()}
              class="border-2 border-dashed border-[#800000]/20 hover:border-[#800000]/60 hover:bg-[#800000]/[0.01] transition-all p-8 rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer select-none"
            >
              <FileSpreadsheet class="w-10 h-10 text-gray-400 shrink-0" />
              <div class="text-center">
                <p class="text-xs font-bold text-[#800000]">
                  {csvFile ? `Selected: ${csvFile.name}` : 'Drag & Drop CSV template file here'}
                </p>
                <p class="text-[10px] text-gray-400 font-semibold mt-1">Or click to inspect file directories</p>
              </div>
              <input
                type="file"
                id="csv-picker-element"
                accept=".csv"
                onChange={handleCsvSelected}
                class="hidden"
              />
            </div>

            {/* CSV details button actions */}
            <div class="flex items-center justify-end gap-3 select-none pt-2">
              <button
                type="button" onClick={() => { setShowCSVModal(false); setCsvFile(null); }}
                class="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!csvFile || csvUploading}
                onClick={handleUploadCsv}
                class="px-5 py-2 bg-[#800000] hover:bg-[#680000] disabled:bg-gray-200 text-white rounded-lg text-sm font-bold shadow pointer uppercase tracking-wider"
              >
                {csvUploading ? 'Uploading file...' : 'Import Records'}
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}
