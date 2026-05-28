import { useState, useMemo } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';

export default function DataTable({ columns = [], data = [], searchPlaceholder = 'Search records...' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // 1. Sort and search records
  const handleSort = (accessor) => {
    if (!accessor) return;
    let direction = 'asc';
    if (sortConfig.key === accessor && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: accessor, direction });
  };

  // 2. Global fuzzy filtering of rows data
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const lowerSearch = searchTerm.toLowerCase();
    return data.filter((row) => {
      return Object.keys(row).some((key) => {
        const val = row[key];
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(lowerSearch);
      });
    });
  }, [data, searchTerm]);

  // Reset pagination on search trigger
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // 3. Sort logic applied to filtered data
  const sortedData = useMemo(() => {
    const list = [...filteredData];
    if (sortConfig.key) {
      list.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        }

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();

        if (strA < strB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (strA > strB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [filteredData, sortConfig]);

  // 4. Extract current slice of page items
  const paginatedData = useMemo(() => {
    const fromIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(fromIndex, fromIndex + itemsPerPage);
  }, [sortedData, currentPage]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage) || 1;

  return (
    <div id="datatable-wrapper" class="bg-white rounded-xl border border-gray-100 shadow-custom overflow-hidden">
      {/* Top Search Controls Bar */}
      <div id="datatable-toolbar" class="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-50">
        <div id="search-input-group" class="relative max-w-xs w-full">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search class="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder={searchPlaceholder}
            class="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 focus:border-[#800000] focus:bg-white rounded-lg focus:outline-none transition-all placeholder:text-gray-400 font-medium"
            id="table-search-box"
          />
        </div>
        <div id="table-record-count-indicator" class="text-xs font-semibold text-gray-500">
          Showing {sortedData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, sortedData.length)} of {sortedData.length} records
        </div>
      </div>

      {/* Actual Data Table Grid viewport */}
      <div id="table-scroll-viewport" class="overflow-x-auto w-full">
        <table id="datatable-grid" class="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr class="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-gray-100">
              {columns.map((col, index) => (
                <th
                  key={index}
                  onClick={() => col.sortable !== false && handleSort(col.accessor)}
                  class={`px-6 py-4 ${col.sortable !== false ? 'cursor-pointer select-none' : ''} hover:bg-gray-100/50 transition-colors pointer`}
                >
                  <div class="flex items-center gap-1.5 font-bold text-[11px] text-gray-600">
                    {col.header}
                    {col.sortable !== false && col.accessor && (
                      <ArrowUpDown className="w-3 h-3 text-gray-400 shrink-0" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} class="px-6 py-12 text-center text-gray-400 font-medium bg-white">
                  No records matching search query.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr 
                  key={rowIndex} 
                  class="hover:bg-[#800000]/[0.01] transition-colors font-medium text-gray-800"
                >
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} class="px-6 py-3.5">
                      {col.render ? col.render(row) : (row[col.accessor] !== null && row[col.accessor] !== undefined ? String(row[col.accessor]) : '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Controller footer */}
      {totalPages > 1 && (
        <div id="datatable-pagination-footer" class="px-6 py-4 flex items-center justify-between border-t border-gray-50 bg-white">
          <div class="text-xs text-gray-500 font-semibold">
            Page {currentPage} of {totalPages}
          </div>
          <div class="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              class="p-1.5 border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 disabled:bg-gray-50 disabled:text-gray-300 rounded-lg transition-colors pointer shrink-0"
              id="pagination-prev"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              class="p-1.5 border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 disabled:bg-gray-50 disabled:text-gray-300 rounded-lg transition-colors pointer shrink-0"
              id="pagination-next"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
