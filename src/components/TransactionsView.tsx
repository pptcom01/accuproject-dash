import { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { formatCurrency } from '../utils/accounting';
import { 
  Search, 
  Filter, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  Download, 
  ArrowUpDown, 
  Calendar, 
  Building, 
  Wallet, 
  HardHat, 
  RotateCcw,
  CheckCircle2
} from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  onOpenNewTx: () => void;
  onEditTx: (tx: Transaction) => void;
  onDeleteTx: (id: string) => void;
  onExportCSV: () => void;
  initialProjectFilter?: string;
}

export function TransactionsView({
  transactions,
  onOpenNewTx,
  onEditTx,
  onDeleteTx,
  onExportCSV,
  initialProjectFilter = 'all'
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [selectedProject, setSelectedProject] = useState(initialProjectFilter);
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Extract unique values for filter dropdowns
  const companies = useMemo(() => {
    return Array.from(new Set(transactions.map(t => t.company).filter(Boolean)));
  }, [transactions]);

  const projects = useMemo(() => {
    return Array.from(new Set(transactions.map(t => t.project).filter(Boolean))).sort();
  }, [transactions]);

  const accounts = useMemo(() => {
    return Array.from(new Set(transactions.map(t => t.account).filter(Boolean))).sort();
  }, [transactions]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchDesc = (t.description || '').toLowerCase().includes(q);
        const matchDoc = (t.docNo || '').toLowerCase().includes(q);
        const matchProject = (t.project || '').toLowerCase().includes(q);
        const matchAccount = (t.account || '').toLowerCase().includes(q);
        const matchCat = (t.category || '').toLowerCase().includes(q);
        const matchRemarks = (t.remarks || '').toLowerCase().includes(q);
        if (!matchDesc && !matchDoc && !matchProject && !matchAccount && !matchCat && !matchRemarks) {
          return false;
        }
      }

      // Company
      if (selectedCompany !== 'all' && t.company !== selectedCompany) {
        return false;
      }

      // Project
      if (selectedProject !== 'all' && t.project !== selectedProject) {
        return false;
      }

      // Account
      if (selectedAccount !== 'all' && t.account !== selectedAccount) {
        return false;
      }

      // Type
      if (selectedType === 'income' && t.debit <= 0) return false;
      if (selectedType === 'expense' && t.credit <= 0) return false;
      if (selectedType === 'transfer') {
        const isTr = t.category.includes('โอน') || t.description.includes('โอนระหว่างบัญชี') || t.description.includes('โอนเงิน');
        if (!isTr) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date_desc') return b.isoDate.localeCompare(a.isoDate);
      if (sortBy === 'date_asc') return a.isoDate.localeCompare(b.isoDate);
      if (sortBy === 'amount_desc') return Math.max(b.debit, b.credit) - Math.max(a.debit, a.credit);
      if (sortBy === 'amount_asc') return Math.max(a.debit, a.credit) - Math.max(b.debit, b.credit);
      return 0;
    });
  }, [transactions, search, selectedCompany, selectedProject, selectedAccount, selectedType, sortBy]);

  // Aggregate stats of filtered transactions
  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(t => {
      income += t.debit;
      expense += t.credit;
    });
    return {
      income,
      expense,
      net: income - expense,
      count: filteredTransactions.length
    };
  }, [filteredTransactions]);

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  const resetFilters = () => {
    setSearch('');
    setSelectedCompany('all');
    setSelectedProject('all');
    setSelectedAccount('all');
    setSelectedType('all');
    setSortBy('date_desc');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Header Bar & Quick Actions */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            สมุดบัญชีรายรับ-รายจ่าย (Corporate Ledger)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            บันทึกรายการบัญชีทั้งหมด {transactions.length} รายการ (แสดงผลตามตัวกรอง {filteredTransactions.length} รายการ)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExportCSV}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>ส่งออก Excel/CSV</span>
          </button>
          <button
            onClick={onOpenNewTx}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>เพิ่มรายการใหม่</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="ค้นหาเอกสาร, ผู้รับเหมา, รายการ..."
              className="w-full pl-8.5 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-xs"
            />
          </div>

          {/* Company Filter */}
          <div className="relative">
            <select
              value={selectedCompany}
              onChange={(e) => { setSelectedCompany(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 text-xs font-medium"
            >
              <option value="all">🏢 ทุกบริษัท / กิจการร่วมค้า</option>
              {companies.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Project Filter */}
          <div className="relative">
            <select
              value={selectedProject}
              onChange={(e) => { setSelectedProject(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 text-xs font-medium"
            >
              <option value="all">🚧 ทุกโครงการ / สายทาง</option>
              {projects.map((p, i) => (
                <option key={i} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Bank Account Filter */}
          <div className="relative">
            <select
              value={selectedAccount}
              onChange={(e) => { setSelectedAccount(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 text-xs font-medium truncate"
            >
              <option value="all">💳 ทุกบัญชีธนาคาร</option>
              {accounts.map((a, i) => (
                <option key={i} value={a}>{a.length > 35 ? a.substring(0, 35) + '...' : a}</option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="relative flex gap-1">
            <select
              value={selectedType}
              onChange={(e) => { setSelectedType(e.target.value as any); setCurrentPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 text-xs font-medium"
            >
              <option value="all">📊 ทุกประเภทรายการ</option>
              <option value="income">🟢 รายรับเท่านั้น (Dr.)</option>
              <option value="expense">🔴 รายจ่ายเท่านั้น (Cr.)</option>
              <option value="transfer">🔄 โอนระหว่างบัญชี</option>
            </select>

            <button
              onClick={resetFilters}
              title="ล้างตัวกรอง"
              className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filtered Result Metrics Ribbon */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-500 font-medium">ผลรวมรายการที่กรอง:</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">รายรับ:</span>
              <span className="font-bold text-emerald-600">{formatCurrency(filteredSummary.income)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">รายจ่าย:</span>
              <span className="font-bold text-rose-600">{formatCurrency(filteredSummary.expense)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">สุทธิ:</span>
              <span className={`font-bold ${filteredSummary.net >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>
                {formatCurrency(filteredSummary.net)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">เรียงตาม:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700"
            >
              <option value="date_desc">วันที่ (ใหม่สุดก่อน)</option>
              <option value="date_asc">วันที่ (เก่าสุดก่อน)</option>
              <option value="amount_desc">ยอดเงิน (มากไปน้อย)</option>
              <option value="amount_asc">ยอดเงิน (น้อยไปมาก)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 select-none">
                <th className="py-3 px-3.5 whitespace-nowrap">วันที่</th>
                <th className="py-3 px-3.5 whitespace-nowrap">เลขที่เอกสาร</th>
                <th className="py-3 px-3.5">บริษัท & บัญชี</th>
                <th className="py-3 px-3.5 min-w-[240px]">รายละเอียดรายการ</th>
                <th className="py-3 px-3.5 whitespace-nowrap">โครงการ</th>
                <th className="py-3 px-3.5 whitespace-nowrap">หมวดหมู่</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">รายรับ (Dr.)</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">รายจ่าย (Cr.)</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">คงเหลือยกไป</th>
                <th className="py-3 px-3 text-center whitespace-nowrap no-print">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    ไม่พบรายการบัญชีที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-blue-50/30 transition-colors group">
                    
                    {/* Date */}
                    <td className="py-3 px-3.5 whitespace-nowrap font-medium text-slate-900">
                      {tx.date}
                    </td>

                    {/* Doc No */}
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      {tx.docNo ? (
                        <span className="font-mono bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200">
                          {tx.docNo}
                        </span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>

                    {/* Company & Bank Account */}
                    <td className="py-3 px-3.5 max-w-[200px]">
                      <span className="font-bold text-slate-900 block truncate" title={tx.company}>
                        {tx.company}
                      </span>
                      <span className="text-[10px] text-slate-500 block truncate" title={tx.account}>
                        {tx.account}
                      </span>
                    </td>

                    {/* Description */}
                    <td className="py-3 px-3.5">
                      <div className="font-medium text-slate-800 leading-relaxed">
                        {tx.description}
                      </div>
                      {tx.remarks && (
                        <div className="text-[11px] text-slate-400 italic mt-0.5">
                          หมายเหตุ: {tx.remarks}
                        </div>
                      )}
                    </td>

                    {/* Project */}
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200" title={tx.project}>
                        {tx.project.length > 25 ? tx.project.substring(0, 25) + '...' : tx.project}
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {tx.category.length > 20 ? tx.category.substring(0, 20) + '...' : tx.category}
                      </span>
                    </td>

                    {/* Debit / Income */}
                    <td className="py-3 px-3.5 text-right whitespace-nowrap font-bold text-emerald-600 font-mono">
                      {tx.debit > 0 ? formatCurrency(tx.debit) : '-'}
                    </td>

                    {/* Credit / Expense */}
                    <td className="py-3 px-3.5 text-right whitespace-nowrap font-bold text-rose-600 font-mono">
                      {tx.credit > 0 ? formatCurrency(tx.credit) : '-'}
                    </td>

                    {/* Running Balance */}
                    <td className="py-3 px-3.5 text-right whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {tx.runningBalance !== undefined ? (
                        <span className={tx.runningBalance < 0 ? 'text-rose-600 font-semibold' : ''}>
                          {formatCurrency(tx.runningBalance)}
                        </span>
                      ) : '-'}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                      <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEditTx(tx)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                          title="แก้ไขรายการ"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteTx(tx.id)}
                          className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="ลบรายการ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>แสดง</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
            >
              <option value={25}>25 รายการ</option>
              <option value={50}>50 รายการ</option>
              <option value={100}>100 รายการ</option>
            </select>
            <span>จากทั้งหมด {filteredTransactions.length} รายการ</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded-md font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
            >
              ก่อนหน้า
            </button>
            <span className="px-2 font-medium">
              หน้า {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-white border border-slate-200 rounded-md font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
            >
              ถัดไป
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
