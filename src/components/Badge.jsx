export default function Badge({ value }) {
  if (!value) return null;

  const textVal = String(value).trim();

  // Color mapping based on status values
  const mappings = {
    // Lead Temperatures
    'Hot': 'bg-rose-50 text-rose-700 border-rose-200',
    'Warm': 'bg-amber-50 text-amber-700 border-amber-200',
    'Cold': 'bg-blue-50 text-blue-700 border-blue-200',
    'New': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Closed': 'bg-gray-50 text-gray-700 border-gray-200',

    // Attendance Clock statuses
    'Present': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Late': 'bg-amber-50 text-amber-700 border-amber-200',
    'Absent': 'bg-rose-50 text-rose-700 border-rose-200',
    'Half-day': 'bg-orange-50 text-orange-700 border-orange-200',

    // Leave & Expense approvals
    'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
    'Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Rejected': 'bg-rose-50 text-rose-700 border-rose-200',

    // Unit Inventories
    'Available': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Booked': 'bg-amber-50 text-amber-700 border-amber-200',
    'Active': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Inactive': 'bg-rose-50 text-rose-700 border-rose-200',
    'Sold': 'bg-rose-50 text-rose-700 border-rose-200',
    'Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200'
  };

  const matchedStyle = mappings[textVal] || 'bg-gray-50 text-gray-700 border-gray-200';

  return (
    <span 
      id={`badge-${textVal.toLowerCase().replace(/\s+/g, '-')}`}
      class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${matchedStyle}`}
    >
      {textVal}
    </span>
  );
}
