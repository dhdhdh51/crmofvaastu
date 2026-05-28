import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Edit2, 
  Printer, 
  Coins, 
  CalendarCheck, 
  Briefcase, 
  Download,
  AlertCircle,
  PiggyBank,
  CheckCheck,
  X
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import DataTable from '../components/DataTable.jsx';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Toast from '../components/Toast.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Payroll() {
  const { user } = useAuth();
  const [payrollRows, setPayrollRows] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal controls
  const [showGenModal, setShowGenModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);

  // Active selections
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Forms state: Generate
  const [genMonth, setGenMonth] = useState('January');
  const [genYear, setGenYear] = useState('2026');

  // Forms state: Edit
  const [bonus, setBonus] = useState('');
  const [lop, setLop] = useState('');

  // Forms state: Release Payment
  const [payMethod, setPayMethod] = useState('Bank Transfer');
  const [txId, setTxId] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Payslip details
  const [slipData, setSlipData] = useState(null);
  const [loadingSlip, setLoadingSlip] = useState(false);

  // Toast notifications
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadPayroll = async () => {
    try {
      const res = await api.get('/payroll');
      setPayrollRows(res.data || []);
    } catch (err) {
      triggerToast('Could not load payroll database rows', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, []);

  // GENERATE ACTION
  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/payroll/generate', {
        month: genMonth,
        year: parseInt(genYear)
      });
      triggerToast(res.data.message || `Payroll records generated for ${genMonth} ${genYear}!`);
      setShowGenModal(false);
      loadPayroll();
    } catch (err) {
      triggerToast(err.response?.data?.message || 'Payroll calculations fail', 'error');
    }
  };

  // OPEN EDIT RECORD
  const handleOpenEdit = (rec) => {
    setSelectedRecord(rec);
    setBonus(rec.bonus);
    setLop(rec.loss_of_pay);
    setShowEditModal(true);
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    try {
      await api.put(`/payroll/${selectedRecord.id}`, {
        bonus: parseFloat(bonus || 0),
        loss_of_pay: parseFloat(lop || 0)
      });
      triggerToast('Payroll salary adjustments logged.');
      setShowEditModal(false);
      setSelectedRecord(null);
      loadPayroll();
    } catch (err) {
      triggerToast('Operational block updating values', 'error');
    }
  };

  // OPEN RELEASE ACTION
  const handleOpenPay = (rec) => {
    setSelectedRecord(rec);
    setPayMethod('Bank Transfer');
    setTxId('');
    setPayNotes('');
    setShowPayModal(true);
  };

  const handleReleasePayment = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    try {
      const res = await api.put(`/payroll/${selectedRecord.id}/pay`, {
        payment_method: payMethod,
        transaction_id: txId || `TX-${Date.now()}`,
        notes: payNotes || 'Monthly salary released'
      });
      triggerToast(res.data.message || 'Payment released and payslip dispatched!');
      setShowPayModal(false);
      setSelectedRecord(null);
      loadPayroll();
    } catch (err) {
      triggerToast('Could not dispatch transaction payouts', 'error');
    }
  };

  // FETCH SLIP DETAILS FOR MODAL
  const handleOpenSlip = async (rec) => {
    setLoadingSlip(true);
    setSelectedRecord(rec);
    setShowSlipModal(true);
    try {
      const res = await api.get(`/payroll/${rec.id}/slip`);
      setSlipData(res.data);
    } catch (err) {
      triggerToast('Could not assemble payslip view', 'error');
      setShowSlipModal(false);
    } finally {
      setLoadingSlip(false);
    }
  };

  // Trigger browser printer
  const handlePrintSlip = () => {
    window.print();
  };

  const columns = [
    {
      header: 'Staff Member',
      accessor: 'employee_name',
      render: (row) => (
        <div class="flex flex-col text-xs font-bold uppercase text-gray-800">
          <span>{row.employee_name}</span>
          <span class="text-[9px] text-[#D4AF37] leading-none mt-1 font-semibold capitalize tracking-wider">{row.role_name}</span>
        </div>
      )
    },
    {
      header: 'Period Period',
      accessor: 'salary_month',
      render: (row) => (
        <span class="font-bold text-gray-700">
          {row.salary_month} {row.salary_year}
        </span>
      )
    },
    {
      header: 'Basic Salary',
      accessor: 'base_salary',
      render: (row) => `Rs. ${parseFloat(row.base_salary).toLocaleString('en-IN')}`
    },
    {
      header: 'Bonuses',
      accessor: 'bonus',
      render: (row) => (
        <span class="text-emerald-700 font-semibold px-2 py-0.5 bg-emerald-50 rounded">
          +Rs. {parseFloat(row.bonus).toLocaleString('en-IN')}
        </span>
      )
    },
    {
      header: 'LOP Deduction',
      accessor: 'loss_of_pay',
      render: (row) => (
        <span class={`font-semibold px-2 py-0.5 rounded ${row.loss_of_pay > 0 ? 'bg-rose-50 text-rose-700' : 'text-gray-400'}`}>
          -Rs. {parseFloat(row.loss_of_pay).toLocaleString('en-IN')}
        </span>
      )
    },
    {
      header: 'Worked Days',
      accessor: 'worked_days',
      render: (row) => (
        <span class="font-bold text-[#800000]">
          {row.worked_days} / {row.total_working_days} Days
        </span>
      )
    },
    {
      header: 'Disbursed Net',
      accessor: 'net_salary',
      render: (row) => (
        <span class="font-black text-slate-900 text-sm">
          Rs. {parseFloat(row.net_salary).toLocaleString('en-IN')}
        </span>
      )
    },
    {
      header: 'Payment Status',
      accessor: 'status',
      render: (row) => <Badge value={row.status} />
    },
    {
      header: 'System Operations',
      sortable: false,
      render: (row) => (
        <div class="flex items-center gap-1.5 select-none font-bold">
          
          <button
            onClick={() => handleOpenSlip(row)}
            class="p-1 px-1.5 bg-gray-55 border border-gray-100 text-gray-500 rounded hover:text-white hover:bg-gray-800 text-xs flex items-center gap-1 pointer shadow-xs"
            title="Inspect Payslip document"
            id={`btn-slip-${row.id}`}
          >
            <Printer class="w-3.5 h-3.5" />
            <span>Audit Slip</span>
          </button>

          {row.status !== 'Paid' && (
            <>
              <button
                onClick={() => handleOpenEdit(row)}
                class="p-1.5 text-gray-400 hover:text-gray-700 border rounded cursor-pointer hover:bg-gray-50 shadow-xs"
                title="Adjust Bonus/LOP metrics"
                id={`btn-edit-salary-${row.id}`}
              >
                <Edit2 class="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleOpenPay(row)}
                class="p-1 px-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs animate-bounce-short"
                id={`btn-release-pay-${row.id}`}
              >
                <CheckCheck class="w-3.5 h-3.5" />
                <span>Pay Out</span>
              </button>
            </>
          )}

        </div>
      )
    }
  ];

  return (
    <div id="payroll-view-body" class="space-y-6 animate-in fade-in duration-200">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />

      {/* Title */}
      <div id="payroll-header" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div>
          <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider select-none">Payroll Ledger Matrix</h3>
          <p class="text-xs text-gray-400 font-semibold mt-1">Review worked ratios, compute monthly salary statements, and release email payslips</p>
        </div>
        <button
          onClick={() => setShowGenModal(true)}
          class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg transition-colors pointer flex items-center gap-1.5 shadow uppercase tracking-wider"
          id="generate-salary-ledger-btn"
        >
          <Plus class="w-4 h-4" />
          <span>Prepare Payroll</span>
        </button>
      </div>

      {/* Main DataTable panel */}
      <DataTable 
        columns={columns} 
        data={payrollRows} 
        searchPlaceholder="Type staff name, salary month, payment status..." 
      />

      {/* GENERATE LEDGER DIALOG */}
      {showGenModal && (
        <Modal title="Compile Monthly Employee Payroll" onClose={() => setShowGenModal(false)}>
          <form onSubmit={handleGeneratePayroll} class="space-y-4">
            <div id="info-note" class="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs leading-relaxed flex gap-2">
              <AlertCircle class="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
              <p class="font-semibold">Preparation scans all system attendance logs for the period period, calculating worked fractions and compiling ABSENT registers into Loss of Pay deductions automatically.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 select-none">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Salary Month Period *</label>
                <select
                  value={genMonth} onChange={(e) => setGenMonth(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-[#800000]"
                >
                  {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Accounting Year *</label>
                <select
                  value={genYear} onChange={(e) => setGenYear(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                >
                  {['2025', '2026', '2027'].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowGenModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Compile Cycles
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ADJUST BONUSES / LOP MODAL */}
      {showEditModal && selectedRecord && (
        <Modal title={`Salary Adjustments: ${selectedRecord.employee_name}`} onClose={() => setShowEditModal(false)}>
          <form onSubmit={handleUpdateRecord} class="space-y-4">
            <div id="edit-meta-banner" class="text-xs p-3 bg-gray-50 rounded-lg border flex justify-between select-none font-semibold text-gray-600">
              <span>Base Salary: Rs. {parseFloat(selectedRecord.base_salary).toLocaleString()}</span>
              <span>Logged Worked Days: {selectedRecord.worked_days} Days</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold text-gray-400 uppercase">Performance Bonus (INR) *</label>
                <input
                  type="number" required
                  value={bonus} onChange={(e) => setBonus(e.target.value)}
                  placeholder="e.g. 5000"
                  class="w-full border border-[#D4AF37]/40 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-emerald-800"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-gray-400 uppercase">Loss Of Pay Penalty (INR) *</label>
                <input
                  type="number" required
                  value={lop} onChange={(e) => setLop(e.target.value)}
                  placeholder="e.g. 1500"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold text-rose-800"
                />
              </div>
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
                Save Adjustments
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DISBURSE PAYMENT MODAL */}
      {showPayModal && selectedRecord && (
        <Modal title={`Disburse Payouts - ${selectedRecord.employee_name}`} onClose={() => setShowPayModal(false)}>
          <form onSubmit={handleReleasePayment} class="space-y-4">
            <div id="disburse-summary-badge" class="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-center select-none font-bold">
              <p class="text-xs text-gray-500 uppercase tracking-widest">Calculated Disbursements Total Net Net:</p>
              <p class="text-2xl font-black text-emerald-800 mt-1">Rs. {parseFloat(selectedRecord.net_salary).toLocaleString('en-IN')}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 select-none">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Payment Channel *</label>
                <select
                  value={payMethod} onChange={(e) => setPayMethod(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                >
                  <option value="Bank Transfer">Bank Transfer (IMPS/NEFT)</option>
                  <option value="Cash Handout">Cash Handout</option>
                  <option value="Check Draft">Cheque Draft</option>
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Transaction/Reference ID</label>
                <input
                  type="text"
                  value={txId} onChange={(e) => setTxId(e.target.value)}
                  placeholder="e.g. TXN998877661122"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400 block pb-1">Transaction description</label>
              <textarea
                value={payNotes} onChange={(e) => setPayNotes(e.target.value)}
                placeholder="Monthly base salary disbursement logs, perfor bonous configurations..."
                rows="2"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowPayModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Disburse Funds
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* PRINT SLIP INVOICE MODAL */}
      {showSlipModal && selectedRecord && (
        <Modal title="VastuVeda Salary Payslip View" onClose={() => setShowSlipModal(false)}>
          {loadingSlip ? (
            <div class="p-12 text-center text-xs text-gray-400 font-bold">LOADING ACCRUAL RECORDS...</div>
          ) : !slipData ? (
            <p class="text-xs text-gray-400 font-bold text-center">Payslip assembly error.</p>
          ) : (
            <div id="payslip-invoice-sheet" class="space-y-6">
              
              {/* Header printable segment */}
              <div class="flex items-start justify-between border-b-2 border-[#800000] pb-4 print-header select-none">
                <div class="space-y-0.5">
                  <h4 class="font-black text-lg tracking-tight text-[#800000] uppercase">VastuVeda Realty Private Limited</h4>
                  <p class="text-[10px] text-gray-400 font-bold">VastuVeda Plaza, Tower 2, Sector 62, Noida, NCR</p>
                  <p class="text-[10px] text-gray-400 font-semibold">Email: salaries@vastuveda.com | Contact: +91 120 456789</p>
                </div>
                <div class="text-right">
                  <span class="text-xs font-bold block text-[#D4AF37] uppercase tracking-wider">Salary Payslip</span>
                  <span class="text-[11px] text-slate-800 font-black block mt-1">{slipData.salary_month} {slipData.salary_year}</span>
                  <span class="text-[9px] text-gray-400 font-semibold block uppercase">Slip #{slipData.id}</span>
                </div>
              </div>

              {/* Employees and Company matrix */}
              <div class="grid grid-cols-2 gap-4 text-xs select-none">
                <div class="space-y-1">
                  <p class="font-black border-b text-[10px] text-gray-400 uppercase tracking-widest pb-0.5">Staff Associate Details</p>
                  <p class="font-bold text-gray-800 text-sm">{slipData.employee_name}</p>
                  <p class="text-gray-400 font-semibold">Employee ID: <span class="font-bold text-slate-700">{slipData.employee_id}</span></p>
                  <p class="text-gray-400 font-semibold">Organization Role: <span class="text-[#800000] font-black capitalize">{slipData.role_name}</span></p>
                </div>
                <div class="space-y-1">
                  <p class="font-black border-b text-[10px] text-gray-400 uppercase tracking-widest pb-0.5">Disbursement Logistics</p>
                  <p class="text-gray-400 font-semibold">Calculated Month: <span class="font-bold text-slate-700">{slipData.salary_month} {slipData.salary_year}</span></p>
                  <p class="text-gray-400 font-semibold">Payment Status: <span class="font-black text-rose-800 capitalize">{slipData.status}</span></p>
                  {slipData.status === 'Paid' && (
                    <>
                      <p class="text-gray-400 font-semibold">Payout Channel: <span class="font-bold text-slate-700">{slipData.payment_method}</span></p>
                      <p class="text-gray-400 font-semibold">Transaction Reference: <span class="font-mono text-slate-800 font-bold">{slipData.transaction_id}</span></p>
                    </>
                  )}
                </div>
              </div>

              {/* Ratios Worked days indicator */}
              <div class="p-3 bg-gray-50 border rounded-lg text-xs leading-none flex items-center justify-between font-bold text-gray-600 select-none">
                <span>Working Days Period: {slipData.total_working_days} Days</span>
                <span>Days Worked: {slipData.worked_days} Days</span>
                <span class="text-[#800000]">Accrued Attendance Ratio: {((slipData.worked_days / slipData.total_working_days) * 100).toFixed(0)}%</span>
              </div>

              {/* Items Breakdown list */}
              <div class="space-y-2 select-none">
                <div class="grid grid-cols-3 border-b text-[10px] font-bold text-gray-400 uppercase pb-1">
                  <span>Accrual Categorization</span>
                  <span class="text-center">Rate / Logic</span>
                  <span class="text-right">Total Accrued</span>
                </div>

                <div class="space-y-1.5 text-xs">
                  <div class="grid grid-cols-3 font-semibold text-gray-800">
                    <span>Base Contractual Salary</span>
                    <span class="text-center">Monthly basic</span>
                    <span class="text-right">Rs. {parseFloat(slipData.base_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>

                  <div class="grid grid-cols-3 font-semibold text-emerald-700">
                    <span>Performance Incentive / Bonuses</span>
                    <span class="text-center">Adjusted amount</span>
                    <span class="text-right">+Rs. {parseFloat(slipData.bonus).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>

                  <div class="grid grid-cols-3 font-semibold text-rose-700">
                    <span>Loss of Pay Ded (Days Absent)</span>
                    <span class="text-center">Attendance subtraction</span>
                    <span class="text-right">-Rs. {parseFloat(slipData.loss_of_pay).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {/* Final sum */}
                <div class="grid grid-cols-3 border-t-2-dashed pt-2.5 font-bold text-sm">
                  <span class="text-[#800000] uppercase tracking-wide">Net Payout Accrued</span>
                  <span class="text-center">Total Net disbursement</span>
                  <span class="text-right text-gray-900 font-extrabold text-[#800000]">
                    Rs. {parseFloat(slipData.net_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Invoice notes footer */}
              <div id="slip-meta-notes" class="text-[10px] text-gray-400 font-semibold border-t pt-3 leading-relaxed select-none italic text-center">
                * This slip is generated on VastuVeda Realty CRM payroll ledger matrices, verified by direct coordinate tracking mechanisms. Direct computer ledger - no handwritten seals required.
              </div>

              {/* Printer trigger buttons */}
              <div class="flex items-center justify-between select-none pt-4 no-print border-t border-gray-100">
                <button
                  type="button" onClick={() => setShowSlipModal(false)}
                  class="px-4 py-2 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 cursor-pointer hover:bg-gray-50"
                >
                  Close Document
                </button>
                <div class="flex items-center gap-2">
                  <button
                    onClick={handlePrintSlip}
                    class="px-4 py-2 bg-[#800000] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer uppercase tracking-wide"
                  >
                    <Printer class="w-3.5 h-3.5" />
                    <span>Print Slip / Save PDF</span>
                  </button>
                </div>
              </div>

            </div>
          )}
        </Modal>
      )}

    </div>
  );
}
