import { useState, useMemo } from 'react';
import { Disbursement } from '../types';
import { 
  FileText, Plus, Search, Filter, ArrowUpDown, CheckCircle2, 
  Clock, AlertCircle, ExternalLink, Download, Printer, Edit2, 
  Trash2, RefreshCw, Check, Building2, ChevronLeft, ChevronRight,
  TrendingDown, DollarSign, Wallet
} from 'lucide-react';

interface DisbursementsViewProps {
  disbursements: Disbursement[];
  onAddDisbursement: () => void;
  onEditDisbursement: (disbursement: Disbursement) => void;
  onDeleteDisbursement: (id: string) => void;
  onViewDisbursement: (disbursement: Disbursement) => void;
  onTogglePaid: (id: string) => void;
  onSyncToLedger: (disbursements: Disbursement[]) => void;
}

export function DisbursementsView({
  disbursements,
  onAddDisbursement,
  onEditDisbursement,
  onDeleteDisbursement,
  onViewDisbursement,
  onTogglePaid,
  onSyncToLedger
}: DisbursementsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Extract unique companies & projects for filtering
  const companiesList = useMemo(() => {
    const set = new Set<string>();
    disbursements.forEach(d => { if (d.company) set.add(d.company); });
    return Array.from(set).sort();
  }, [disbursements]);

  const projectsList = useMemo(() => {
    const set = new Set<string>();
    disbursements.forEach(d => { if (d.project) set.add(d.project); });
    return Array.from(set).sort();
  }, [disbursements]);

  // Calculations
  const stats = useMemo(() => {
    let totalRequested = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalTaxDeducted = 0;
    let totalRetention = 0;
    let paidCount = 0;
    let pendingCount = 0;

    disbursements.forEach(d => {
      if (d.status !== 'cancelled') {
        totalRequested += d.totalAmount;
        if (d.status === 'paid') {
          totalPaid += (d.transferAmount || d.totalAmount);
          paidCount++;
        } else {
          totalPending += d.totalAmount;
          pendingCount++;
        }

        // Calculate tax & retention from items
        d.items?.forEach(item => {
          if (item.description.includes('ภาษี') && item.amount < 0) {
            totalTaxDeducted += Math.abs(item.amount);
          }
          if ((item.description.includes('ประกัน') || item.description.includes('ค้ำประกัน')) && item.amount < 0) {
            totalRetention += Math.abs(item.amount);
          }
        });
      }
    });

    return {
      totalRequested,
      totalPaid,
      totalPending,
      totalTaxDeducted,
      totalRetention,
      paidCount,
      pendingCount,
      totalCount: disbursements.length
    };
  }, [disbursements]);

  // Filtered list
  const filteredDisbursements = useMemo(() => {
    return disbursements.filter(d => {
      const matchSearch = searchTerm === '' || 
        d.dbmNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.refDocNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.payeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.expenseType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.recordedBy.toLowerCase().includes(searchTerm.toLowerCase());

      const matchCompany = selectedCompany === 'ALL' || d.company === selectedCompany;
      const matchProject = selectedProject === 'ALL' || d.project === selectedProject;
      const matchStatus = selectedStatus === 'ALL' || d.status === selectedStatus;

      return matchSearch && matchCompany && matchProject && matchStatus;
    });
  }, [disbursements, searchTerm, selectedCompany, selectedProject, selectedStatus]);

  // Pagination
  const totalPages = Math.ceil(filteredDisbursements.length / itemsPerPage) || 1;
  const paginatedDisbursements = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredDisbursements.slice(start, start + itemsPerPage);
  }, [filteredDisbursements, currentPage]);

  const handleExportCSV = () => {
    const headers = [
      'DBM_No', 'Ref_Doc_No', 'Company', 'Entry_Date', 'Due_Date', 
      'Expense_Type', 'Payee_Name', 'Payee_Bank', 'Project', 'Payment_Method', 
      'Total_Amount', 'Status', 'Payment_Date', 'Transfer_Amount', 'Document_Link'
    ];

    const rows = filteredDisbursements.map(d => [
      `"${d.dbmNo}"`,
      `"${d.refDocNo}"`,
      `"${d.company}"`,
      `"${d.entryDate}"`,
      `"${d.dueDate}"`,
      `"${d.expenseType.replace(/"/g, '""')}"`,
      `"${d.payeeName.replace(/"/g, '""')}"`,
      `"${d.payeeBankAccount?.replace(/"/g, '""') || ''}"`,
      `"${d.project.replace(/"/g, '""')}"`,
      `"${d.paymentMethod}"`,
      d.totalAmount,
      `"${d.status}"`,
      `"${d.paymentDate}"`,
      d.transferAmount || '',
      `"${d.documentLink || ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BTC_Disbursements_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#009540]" />
            <span>ระบบจัดการใบตั้งเบิก (Disbursement & Payment Vouchers)</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            บันทึก ตรวจสอบ อนุมัติ และเชื่อมโยงใบตั้งเบิกจ่ายเข้าสู่บัญชีโครงการก่อสร้างแบบเรียลไทม์
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onSyncToLedger(disbursements.filter(d => d.status === 'paid'))}
            className="px-3.5 py-2 bg-blue-50 text-[#005aa9] hover:bg-blue-100 border border-blue-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="นำยอดใบตั้งเบิกที่จ่ายแล้วบันทึกเข้าสมุดบัญชีรายจ่าย"
          >
            <RefreshCw className="w-4 h-4" />
            <span>เชื่อมโยงเข้าสมุดบัญชี</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก CSV</span>
          </button>

          <button
            onClick={onAddDisbursement}
            className="px-4 py-2 bg-[#009540] hover:bg-[#007f36] text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-700/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างใบตั้งเบิกใหม่</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold">ยอดตั้งเบิกทั้งหมด</span>
            <Wallet className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-slate-900">
            ฿{stats.totalRequested.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">ทั้งหมด {stats.totalCount} ฉบับ</div>
        </div>

        <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800 mb-1">
            <span className="text-[11px] font-bold">จ่ายเงินเรียบร้อยแล้ว</span>
            <CheckCircle2 className="w-4 h-4 text-[#009540]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-[#009540]">
            ฿{stats.totalPaid.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-[10px] text-emerald-700 mt-1">{stats.paidCount} รายการที่โอนแล้ว</div>
        </div>

        <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 shadow-xs">
          <div className="flex items-center justify-between text-amber-800 mb-1">
            <span className="text-[11px] font-bold">รอเบิกจ่าย / ตรวจสอบ</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-amber-700">
            ฿{stats.totalPending.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-[10px] text-amber-700 mt-1">{stats.pendingCount} ฉบับรอโอน</div>
        </div>

        <div className="p-4 bg-rose-50/70 rounded-2xl border border-rose-200/80 shadow-xs">
          <div className="flex items-center justify-between text-rose-800 mb-1">
            <span className="text-[11px] font-bold">ภาษีหัก ณ ที่จ่ายรวม</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-rose-700">
            ฿{stats.totalTaxDeducted.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-[10px] text-rose-600 mt-1">ภงด.1 / 3 / 53</div>
        </div>

        <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200/80 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[#005aa9] mb-1">
            <span className="text-[11px] font-bold">เงินค้ำประกันผลงาน</span>
            <DollarSign className="w-4 h-4 text-[#005aa9]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-[#005aa9]">
            ฿{stats.totalRetention.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-[10px] text-blue-600 mt-1">Retention 5% งานรับเหมา</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ค้นหาเลข DBM, ใบสำคัญ, ผู้รับเงิน, รายจ่าย..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#005aa9]"
            />
          </div>

          {/* Company Filter */}
          <div>
            <select
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="ALL">🏢 ทุกบริษัท (All Companies)</option>
              {companiesList.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Project Filter */}
          <div>
            <select
              value={selectedProject}
              onChange={(e) => {
                setSelectedProject(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 truncate"
            >
              <option value="ALL">🏗️ ทุกโครงการก่อสร้าง (All Projects)</option>
              {projectsList.map((p, i) => (
                <option key={i} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="ALL">📋 ทุกสถานะการจ่าย</option>
              <option value="paid">🟢 จ่ายแล้ว (Paid)</option>
              <option value="pending">🟡 รอจ่ายเงิน (Pending)</option>
              <option value="cancelled">⚪ ยกเลิก (Cancelled)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Disbursements Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 font-bold text-slate-600">
              <tr>
                <th className="py-3 px-3 w-10 text-center">สถานะ</th>
                <th className="py-3 px-3 font-mono">เลขที่ DBM</th>
                <th className="py-3 px-3 font-mono">เลขอ้างอิง</th>
                <th className="py-3 px-3">บริษัท</th>
                <th className="py-3 px-3">วันที่ลง/จ่าย</th>
                <th className="py-3 px-3 min-w-[180px]">โครงการ</th>
                <th className="py-3 px-3 min-w-[180px]">ผู้รับเงิน / ซัพพลายเออร์</th>
                <th className="py-3 px-3 min-w-[180px]">รายการรายจ่าย</th>
                <th className="py-3 px-3 text-right">ยอดเบิกสุทธิ (฿)</th>
                <th className="py-3 px-3 text-center">สลิป/เอกสาร</th>
                <th className="py-3 px-3 text-center w-28">การกระทำ</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedDisbursements.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    ไม่พบข้อมูลใบตั้งเบิกตามเงื่อนไขที่ค้นหา
                  </td>
                </tr>
              ) : (
                paginatedDisbursements.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Status Badge */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onTogglePaid(d.id)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          d.status === 'paid' 
                            ? 'bg-emerald-100 text-[#009540] hover:bg-emerald-200' 
                            : d.status === 'pending'
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                        title={d.status === 'paid' ? 'จ่ายแล้ว (คลิกเพื่อเปลี่ยนเป็นรอจ่าย)' : 'รอจ่าย (คลิกเพื่อบันทึกจ่าย)'}
                      >
                        {d.status === 'paid' ? <Check className="w-3.5 h-3.5 font-bold" /> : <Clock className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* DBM No */}
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      <button
                        onClick={() => onViewDisbursement(d)}
                        className="hover:text-[#005aa9] hover:underline cursor-pointer"
                      >
                        {d.dbmNo}
                      </button>
                    </td>

                    {/* Ref No */}
                    <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">
                      {d.refDocNo || '-'}
                    </td>

                    {/* Company */}
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {d.company}
                      </span>
                    </td>

                    {/* Dates */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{d.entryDate}</div>
                      {d.paymentDate && d.paymentDate !== '-' && (
                        <div className="text-[10px] text-[#009540] font-semibold">โอน: {d.paymentDate}</div>
                      )}
                    </td>

                    {/* Project */}
                    <td className="py-3 px-3 max-w-[200px] truncate" title={d.project}>
                      <span className="font-medium text-slate-800">{d.project}</span>
                    </td>

                    {/* Payee */}
                    <td className="py-3 px-3 max-w-[200px] truncate" title={d.payeeName}>
                      <span className="font-bold text-slate-900 block truncate">{d.payeeName}</span>
                      {d.payeeBankAccount && (
                        <span className="text-[10px] text-slate-400 block truncate font-mono">{d.payeeBankAccount}</span>
                      )}
                    </td>

                    {/* Expense Description */}
                    <td className="py-3 px-3 max-w-[220px]">
                      <div className="font-medium text-slate-800 truncate" title={d.expenseType}>
                        {d.expenseType}
                      </div>
                      {d.items && d.items.length > 1 && (
                        <div className="text-[10px] text-slate-400">
                          +{d.items.length - 1} รายการย่อย/หัก
                        </div>
                      )}
                    </td>

                    {/* Total Amount */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      ฿{d.totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Drive Link */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      {d.documentLink ? (
                        <a
                          href={d.documentLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-[#005aa9] hover:bg-blue-100 rounded-lg text-[11px] font-bold"
                          title="เปิดดูสลิปและเอกสารแนบ Google Drive"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>สลิป</span>
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onViewDisbursement(d)}
                          className="p-1.5 text-slate-400 hover:text-[#005aa9] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="ดูรายละเอียด / พิมพ์ใบสำคัญจ่าย"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEditDisbursement(d)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="แก้ไขใบตั้งเบิก"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`ยืนยันการลบใบตั้งเบิก ${d.dbmNo}?`)) {
                              onDeleteDisbursement(d.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 font-medium">
            แสดง {filteredDisbursements.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} ถึง{' '}
            {Math.min(currentPage * itemsPerPage, filteredDisbursements.length)} จากทั้งหมด{' '}
            {filteredDisbursements.length} รายการ
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum = i + 1;
              if (totalPages > 5 && currentPage > 3) {
                pageNum = currentPage - 3 + i;
                if (pageNum > totalPages) pageNum = totalPages - 4 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-lg font-bold transition-colors cursor-pointer ${
                    currentPage === pageNum
                      ? 'bg-[#009540] text-white shadow-xs'
                      : 'hover:bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
