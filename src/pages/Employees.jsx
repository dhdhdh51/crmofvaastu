import { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar, 
  Coins, 
  ShieldCheck, 
  FileSignature, 
  CheckCircle,
  XCircle,
  FileText,
  Clock,
  UserPlus
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import DataTable from '../components/DataTable.jsx';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Employees() {
  const { user } = useAuth();
  
  // Data lists
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active tab selection
  const [activeTab, setActiveTab] = useState('directory'); // 'directory', 'leaves', 'expenses'

  // Modal triggers
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [showEditEmpModal, setShowEditEmpModal] = useState(false);
  const [showAddLeaveModal, setShowAddLeaveModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);

  const [selectedEmp, setSelectedEmp] = useState(null);

  // Forms state: Employee Directory
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [empIdInput, setEmpIdInput] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('5'); // Default Sales Exec
  const [checkinRule, setCheckinRule] = useState('09:30:00');
  const [checkoutRule, setCheckoutRule] = useState('18:30:00');

  // Forms state: Apply Leave
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveType, setLeaveType] = useState('Casual'); // 'Sick', 'Casual', 'Paid'
  const [leaveReason, setLeaveReason] = useState('');

  // Forms state: Submit Expense Claim
  const [expAmount, setExpAmount] = useState('');
  const [expReason, setExpReason] = useState('');
  const [expDate, setExpDate] = useState('');

  // Trash locking
  const [empToDelete, setEmpToDelete] = useState(null);

  // Toast notifications
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadAllData = async () => {
    try {
      const [empRes, leavesRes, expRes, rolesRes] = await Promise.all([
        api.get('/employees').catch(() => ({ data: [] })),
        api.get('/employees/leaves').catch(() => ({ data: [] })),
        api.get('/employees/expenses').catch(() => ({ data: [] })),
        api.get('/roles').catch(() => ({ data: [] }))
      ]);

      setEmployees(empRes.data || []);
      setLeaves(leavesRes.data || []);
      setExpenses(expRes.data || []);
      setRoles(rolesRes.data || []);
    } catch (err) {
      triggerToast('Could not load HR configurations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const clearEmpForm = () => {
    setFirstName('');
    setLastName('');
    setEmpIdInput('');
    setPassword('');
    setRoleId('5');
    setCheckinRule('09:30:00');
    setCheckoutRule('18:30:00');
  };

  const clearLeaveForm = () => {
    setLeaveStart('');
    setLeaveEnd('');
    setLeaveType('Casual');
    setLeaveReason('');
  };

  const clearExpenseForm = () => {
    setExpAmount('');
    setExpReason('');
    setExpDate('');
  };

  const handleOpenEditEmp = (emp) => {
    setSelectedEmp(emp);
    setFirstName(emp.first_name);
    setLastName(emp.last_name);
    setEmpIdInput(emp.employee_id);
    setPassword(''); // leave blank for no change
    setRoleId(String(emp.role_id));
    setCheckinRule(emp.expected_checkin || '09:30:00');
    setCheckoutRule(emp.expected_checkout || '18:30:00');
    setShowEditEmpModal(true);
  };

  // REGISTER EMPLOYEE SYSTEM RECORD
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !empIdInput || !password) {
      triggerToast('All asterisk fields are required.', 'info');
      return;
    }

    try {
      await api.post('/employees', {
        first_name: firstName,
        last_name: lastName,
        employee_id: empIdInput,
        password,
        role_id: parseInt(roleId),
        expected_checkin: checkinRule,
        expected_checkout: checkoutRule
      });
      triggerToast('Employee account created successfully.');
      setShowAddEmpModal(false);
      clearEmpForm();
      loadAllData();
    } catch (err) {
      triggerToast(err.response?.data?.message || 'Error recording employee', 'error');
    }
  };

  // SAVE EMPLOYEE MODIFIED PROFILE
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !empIdInput || !selectedEmp) return;

    try {
      await api.put(`/employees/${selectedEmp.id}`, {
        first_name: firstName,
        last_name: lastName,
        employee_id: empIdInput,
        password: password || undefined, // send password only if edited
        role_id: parseInt(roleId),
        expected_checkin: checkinRule,
        expected_checkout: checkoutRule
      });
      triggerToast('Staff profile amendments saved.');
      setShowEditEmpModal(false);
      setSelectedEmp(null);
      clearEmpForm();
      loadAllData();
    } catch (err) {
      triggerToast('Could not modify employee', 'error');
    }
  };

  // PERMANENT PURGE OF EMPLOYEE PORTAL
  const handleDeleteEmpConfirm = async () => {
    if (!empToDelete) return;
    try {
      await api.delete(`/employees/${empToDelete.id}`);
      triggerToast('Employee account purged.');
      setEmpToDelete(null);
      loadAllData();
    } catch (err) {
      triggerToast('Trouble executing account deletion', 'error');
      setEmpToDelete(null);
    }
  };

  // REQUEST HOLIDAY / LEAVE LAYOUTS
  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd || !leaveReason) return;

    try {
      await api.post('/employees/leaves', {
        start_date: leaveStart,
        end_date: leaveEnd,
        leave_type: leaveType,
        reason: leaveReason
      });
      triggerToast('Holiday leave request submitted successfully.');
      setShowAddLeaveModal(false);
      clearLeaveForm();
      loadAllData();
    } catch (err) {
      triggerToast('Error applying for leaves', 'error');
    }
  };

  // SUBMIT EXPENDITURE CLAIMS
  const handleApplyExpense = async (e) => {
    e.preventDefault();
    if (!expAmount || !expReason || !expDate) return;

    try {
      await api.post('/employees/expenses', {
        amount: parseFloat(expAmount),
        reason: expReason,
        claim_date: expDate
      });
      triggerToast('Business expense reimbursement voucher submitted.');
      setShowAddExpenseModal(false);
      clearExpenseForm();
      loadAllData();
    } catch (err) {
      triggerToast('Error submitting claim Voucher', 'error');
    }
  };

  // AUDIT LEAVE REQUEST
  const handleAuditLeaveStatus = async (id, statusVal) => {
    try {
      await api.put(`/employees/leaves/${id}`, { status: statusVal });
      triggerToast(`Leave request ${statusVal.toLowerCase()}!`);
      loadAllData();
    } catch (err) {
      triggerToast('Insufficient admin/HR permissions', 'error');
    }
  };

  // AUDIT EXPENSE CLAIM
  const handleAuditExpenseStatus = async (id, statusVal) => {
    try {
      await api.put(`/employees/expenses/${id}`, { status: statusVal });
      triggerToast(`Claim request voucher ${statusVal.toLowerCase()}!`);
      loadAllData();
    } catch (err) {
      triggerToast('Insufficient permissions', 'error');
    }
  };

  const isHRorAdmin = ['Super Admin', 'Admin', 'HR'].includes(user?.role_name);
  const isSuperAdminOnly = user?.role_name === 'Super Admin';
  const canCreateOrEditEmployees = ['Super Admin', 'Admin'].includes(user?.role_name);
  const canDeleteEmployees = ['Super Admin'].includes(user?.role_name);

  const columnsDirectory = [
    {
      header: 'Staff Associate ID',
      accessor: 'employee_id',
      render: (row) => (
        <span class="font-extrabold text-[#800000] font-mono block">
          {row.employee_id}
        </span>
      )
    },
    {
      header: 'Staff Name',
      accessor: 'first_name',
      render: (row) => (
        <span class="font-bold text-gray-800">
          {row.first_name} {row.last_name}
        </span>
      )
    },
    {
      header: 'Access Role',
      accessor: 'role_name',
      render: (row) => <Badge value={row.role_name} />
    },
    {
      header: 'Assigned Work Shift Rules',
      accessor: 'expected_checkin',
      render: (row) => (
        <div class="flex items-center gap-2 text-xs text-gray-500 font-semibold font-mono">
          <Clock class="w-3.5 h-3.5 text-[#800000]" />
          <span>{row.expected_checkin?.substring(0, 5)} - {row.expected_checkout?.substring(0, 5)}</span>
        </div>
      )
    },
    {
      header: 'Operations',
      sortable: false,
      render: (row) => {
        if (!canCreateOrEditEmployees && !canDeleteEmployees) {
          return <span class="text-xs text-gray-400 italic">Read-only</span>;
        }
        return (
          <div class="flex items-center gap-2 select-none">
            {canCreateOrEditEmployees && (
              <button
                onClick={() => handleOpenEditEmp(row)}
                class="p-1.5 border border-gray-200 text-gray-500 hover:text-white hover:bg-gray-700 rounded cursor-pointer"
                title="Edit Profile"
                id={`btn-edit-emp-${row.id}`}
              >
                <Edit2 class="w-3.5 h-3.5" />
              </button>
            )}
            {canDeleteEmployees && (
              <button
                onClick={() => setEmpToDelete(row)}
                class="p-1 px-1.5 border border-rose-100 text-rose-500 hover:text-white hover:bg-rose-600 rounded transition-colors pointer"
                title="Deactivate account"
                id={`btn-delete-emp-${row.id}`}
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      }
    }
  ];

  const columnsLeaves = [
    {
      header: 'Applicant Staff',
      accessor: 'employee_name',
      render: (row) => (
        <span class="font-bold text-gray-800 uppercase block text-xs">
          {row.employee_name || `${row.first_name} ${row.last_name}`}
        </span>
      )
    },
    {
      header: 'Holiday Calendars',
      accessor: 'start_date',
      render: (row) => {
        const start = new Date(row.start_date).toLocaleDateString([], { month: 'short', day: 'numeric' });
        const end = new Date(row.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
        return (
          <span class="font-bold text-[#800000]">
            {start} to {end}
          </span>
        );
      }
    },
    {
      header: 'Leave Type / Specs',
      accessor: 'leave_type',
      render: (row) => (
        <span class="font-extrabold text-[#800000] capitalize">
          {row.leave_type || 'Casual'}
        </span>
      )
    },
    { header: 'Memo / Reason', accessor: 'reason' },
    { header: 'Approval', accessor: 'status', render: (row) => <Badge value={row.status} /> },
    {
      header: 'Auditing Outbox',
      sortable: false,
      render: (row) => (
        <div class="flex items-center gap-1.5 select-none font-bold">
          {row.status === 'Pending' && isHRorAdmin ? (
            <>
              <button
                onClick={() => handleAuditLeaveStatus(row.id, 'Approved')}
                class="p-1 px-1.5 bg-emerald-50 text-emerald-700 border border-emerald-150 text-xs font-bold rounded hover:bg-emerald-100 flex items-center gap-1 cursor-pointer shadow-xs"
                id={`btn-approve-leave-${row.id}`}
              >
                <CheckCircle class="w-3.5 h-3.5" />
                <span>Grant</span>
              </button>
              <button
                onClick={() => handleAuditLeaveStatus(row.id, 'Rejected')}
                class="p-1 px-1.5 bg-rose-50 text-rose-700 border border-rose-150 text-xs font-bold rounded hover:bg-rose-100 flex items-center gap-1 cursor-pointer shadow-xs border-transparent"
                id={`btn-reject-leave-${row.id}`}
              >
                <XCircle class="w-3.5 h-3.5" />
                <span>Deny</span>
              </button>
            </>
          ) : (
            <span class="text-xs text-gray-400 font-semibold italic capitalize">{row.status} logs closed</span>
          )}
        </div>
      )
    }
  ];

  const columnsExpenses = [
    {
      header: 'Claimant Staff',
      accessor: 'employee_name',
      render: (row) => (
        <span class="font-bold text-gray-800 uppercase block text-xs">
          {row.employee_name || `${row.first_name} ${row.last_name}`}
        </span>
      )
    },
    {
      header: 'Voucher Bill Date',
      accessor: 'claim_date',
      render: (row) => (
        <span class="font-bold text-gray-500 font-mono text-xs">
          {new Date(row.claim_date).toLocaleDateString()}
        </span>
      )
    },
    {
      header: 'Voucher Amount',
      accessor: 'amount',
      render: (row) => (
        <span class="font-extrabold text-slate-800">
          Rs. {parseFloat(row.amount).toLocaleString('en-IN')}
        </span>
      )
    },
    { header: 'Reimbursement Details', accessor: 'reason' },
    { header: 'Approval', accessor: 'status', render: (row) => <Badge value={row.status} /> },
    {
      header: 'Auditing Actions',
      sortable: false,
      render: (row) => (
        <div class="flex items-center gap-1.5 select-none font-bold">
          {row.status === 'Pending' && isHRorAdmin ? (
            <>
              <button
                onClick={() => handleAuditExpenseStatus(row.id, 'Approved')}
                class="p-1 px-1.5 bg-emerald-50 text-emerald-700 border border-emerald-150 text-xs font-bold rounded hover:bg-emerald-100 flex items-center gap-1 cursor-pointer shadow-xs"
                id={`btn-approve-exp-${row.id}`}
              >
                <CheckCircle class="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
              <button
                onClick={() => handleAuditExpenseStatus(row.id, 'Rejected')}
                class="p-1 px-1.5 bg-rose-50 text-rose-700 border border-rose-150 text-xs font-bold rounded hover:bg-rose-100 flex items-center gap-1 cursor-pointer shadow-xs border-transparent"
                id={`btn-reject-exp-${row.id}`}
              >
                <XCircle class="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            </>
          ) : (
            <span class="text-xs text-gray-400 font-semibold italic capitalize">{row.status} logs finalized</span>
          )}
        </div>
      )
    }
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div id="employees-view-body" class="space-y-6 animate-in fade-in duration-200">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
      
      {empToDelete && (
        <ConfirmDialog
          title="Deactivate staff associate"
          message={`Are you fully sure you want to delete profile for "${empToDelete.first_name} ${empToDelete.last_name}"? Direct deletions may break nested payroll entries history.`}
          onConfirm={handleDeleteEmpConfirm}
          onCancel={() => setEmpToDelete(null)}
        />
      )}

      {/* Header section with Tabs triggers */}
      <div id="employees-title-tabs" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div>
          <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider select-none">HR Administration Desk</h3>
          <p class="text-xs text-gray-400 font-semibold mt-1">Manage corporate directory hierarchies, leaves lists, and expenditures claims</p>
        </div>

        {/* Operational buttons based on tab and clearances */}
        <div class="flex items-center gap-2">
          {activeTab === 'directory' && canCreateOrEditEmployees && (
            <button
              onClick={() => { clearEmpForm(); setShowAddEmpModal(true); }}
              class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg pointer flex items-center gap-1 uppercase tracking-wider shadow"
              id="add-staff-dialog-btn"
            >
              <UserPlus class="w-4 h-4" />
              <span>Add Employee</span>
            </button>
          )}

          {activeTab === 'leaves' && (
            <button
              onClick={() => { clearLeaveForm(); setShowAddLeaveModal(true); }}
              class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg pointer flex items-center gap-1.5 uppercase tracking-wider shadow"
              id="apply-leave-dialog-btn"
            >
              <Calendar class="w-4 h-4" />
              <span>Apply for Holiday</span>
            </button>
          )}

          {activeTab === 'expenses' && (
            <button
              onClick={() => { clearExpenseForm(); setShowAddExpenseModal(true); }}
              class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg pointer flex items-center gap-1.5 uppercase tracking-wider shadow"
              id="apply-expense-dialog-btn"
            >
              <Coins class="w-4 h-4" />
              <span>Submit claims Voucher</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Tabs selector */}
      <div id="hr-control-tabs" class="flex items-center gap-1 bg-white border border-gray-100 p-1 rounded-lg shadow-xs select-none max-w-md">
        <button
          onClick={() => setActiveTab('directory')}
          class={`flex-1 py-1.5 text-xs font-extrabold rounded-md transition-all cursor-pointer ${activeTab === 'directory' ? 'bg-[#800000] text-white' : 'text-gray-500 hover:text-[#800000]'}`}
        >
          Staff Directory
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          class={`flex-1 py-1.5 text-xs font-extrabold rounded-md transition-all cursor-pointer ${activeTab === 'leaves' ? 'bg-[#800000] text-white' : 'text-gray-500 hover:text-[#800000]'}`}
        >
          Holiday Leaves
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          class={`flex-1 py-1.5 text-xs font-extrabold rounded-md transition-all cursor-pointer ${activeTab === 'expenses' ? 'bg-[#800000] text-white' : 'text-gray-500 hover:text-[#800000]'}`}
        >
          Expense Vouchers
        </button>
      </div>

      {/* TAB CONTENTS RENDERS */}
      {activeTab === 'directory' && (
        <DataTable 
          columns={columnsDirectory} 
          data={employees} 
          searchPlaceholder="Search associate name, login ID,expected hours role..." 
        />
      )}

      {activeTab === 'leaves' && (
        <DataTable 
          columns={columnsLeaves} 
          data={leaves} 
          searchPlaceholder="Search applicant, holiday dates, reason status..." 
        />
      )}

      {activeTab === 'expenses' && (
        <DataTable 
          columns={columnsExpenses} 
          data={expenses} 
          searchPlaceholder="Search claimant name, voucher memo, status..." 
        />
      )}

      {/* ADD EMPLOYEE MODAL */}
      {showAddEmpModal && (
        <Modal title="Register Corporate Staff Associate" onClose={() => setShowAddEmpModal(false)}>
          <form onSubmit={handleAddEmployee} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">First Name *</label>
                <input
                  type="text" required
                  value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Sneha"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Last Name *</label>
                <input
                  type="text" required
                  value={lastName} onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Sharma"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Login ID / Employee ID *</label>
                <input
                  type="text" required
                  value={empIdInput} onChange={(e) => setEmpIdInput(e.target.value)}
                  placeholder="e.g. EMP009"
                  class="w-full border border-[#D4AF37]/50 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-mono font-black"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Access Password *</label>
                <input
                  type="password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1 col-span-2">
                <label class="text-xs font-bold uppercase text-gray-400">Authorization Role *</label>
                <select
                  required
                  value={roleId} onChange={(e) => setRoleId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name} clearance</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Expected Check-In rule *</label>
                <input
                  type="text" required
                  value={checkinRule} onChange={(e) => setCheckinRule(e.target.value)}
                  placeholder="09:30:00"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold font-mono text-center"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Expected Check-Out *</label>
                <input
                  type="text" required
                  value={checkoutRule} onChange={(e) => setCheckoutRule(e.target.value)}
                  placeholder="18:30:00"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold font-mono text-center"
                />
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowAddEmpModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Onboard staff
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT EMPLOYEE MODAL */}
      {showEditEmpModal && selectedEmp && (
        <Modal title={`Modify staff Associate: ${selectedEmp.first_name}`} onClose={() => setShowEditEmpModal(false)}>
          <form onSubmit={handleUpdateEmployee} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">First Name *</label>
                <input
                  type="text" required
                  value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Last Name *</label>
                <input
                  type="text" required
                  value={lastName} onChange={(e) => setLastName(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Login ID / Employee ID *</label>
                <input
                  type="text" required
                  value={empIdInput} onChange={(e) => setEmpIdInput(e.target.value)}
                  class="w-full border border-[#D4AF37]/50 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-mono font-black"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Password (blank to keep current)</label>
                <input
                  type="password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1 col-span-2">
                <label class="text-xs font-bold uppercase text-gray-400">Authority Role *</label>
                <select
                  required
                  value={roleId} onChange={(e) => setRoleId(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name} clearance</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Expected Check-In rule *</label>
                <input
                  type="text" required
                  value={checkinRule} onChange={(e) => setCheckinRule(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold font-mono text-center"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Expected Check-Out *</label>
                <input
                  type="text" required
                  value={checkoutRule} onChange={(e) => setCheckoutRule(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold font-mono text-center"
                />
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowEditEmpModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Save Profile
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* APPLY FOR LEAVES MODAL */}
      {showAddLeaveModal && (
        <Modal title="Apply for Leave / Holidays" onClose={() => setShowAddLeaveModal(false)}>
          <form onSubmit={handleApplyLeave} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 select-none">
              <div class="space-y-1">
                <label class="text-xs font-bold text-gray-400 uppercase block pb-1">Start Date *</label>
                <input
                  type="date" required
                  value={leaveStart} onChange={(e) => setLeaveStart(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-gray-400 uppercase block pb-1">End Date *</label>
                <input
                  type="date" required
                  value={leaveEnd} onChange={(e) => setLeaveEnd(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="space-y-1 select-none">
              <label class="text-xs font-bold uppercase text-gray-400">Leave Type *</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
              >
                <option value="Casual">Casual Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Paid">Paid Leave</option>
              </select>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Leave Reason Specification *</label>
              <textarea
                required
                value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)}
                placeholder="Log medical emerg, personal holidays specifications dynamically..."
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowAddLeaveModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Dispatch request
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* SUBMIT EXPENSE CLAIM MODAL */}
      {showAddExpenseModal && (
        <Modal title="Submit Reimbursement claim Voucher" onClose={() => setShowAddExpenseModal(false)}>
          <form onSubmit={handleApplyExpense} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Bill Date *</label>
                <input
                  type="date" required
                  value={expDate} onChange={(e) => setExpDate(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold font-mono text-center"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Claim Amount (INR Rupees) *</label>
                <input
                  type="number" required
                  value={expAmount} onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="e.g. 1500"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Expenditure justification memo *</label>
              <textarea
                required
                value={expReason} onChange={(e) => setExpReason(e.target.value)}
                placeholder="List fuel taxi expenses supporting realty visits, builder snacks, clients negotiations meetings support reasons..."
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowAddExpenseModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Submit Voucher
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
