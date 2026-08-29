import { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { formatCurrency, computeProjectSummaries } from '../utils/accounting';
import { 
  FolderKanban, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Layers, 
  HardHat, 
  Receipt, 
  Truck, 
  Fuel, 
  Wrench, 
  ArrowRight,
  Filter
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

interface ProjectsViewProps {
  transactions: Transaction[];
  selectedProjectName?: string;
  onSelectProject?: (pName: string) => void;
}

const BAR_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#64748b'];

export function ProjectsView({
  transactions,
  selectedProjectName: initialSelectedProject,
  onSelectProject
}: ProjectsViewProps) {
  const projectSummaries = useMemo(() => computeProjectSummaries(transactions), [transactions]);

  const [activeProject, setActiveProject] = useState<string>(
    initialSelectedProject || (projectSummaries[0]?.projectName || '')
  );

  // Selected project details
  const currentProjectStats = useMemo(() => {
    return projectSummaries.find(p => p.projectName === activeProject) || projectSummaries[0];
  }, [projectSummaries, activeProject]);

  // Selected project transactions
  const currentProjectTransactions = useMemo(() => {
    if (!currentProjectStats) return [];
    return transactions.filter(t => t.project === currentProjectStats.projectName);
  }, [transactions, currentProjectStats]);

  // Top cost items in chart
  const costChartData = useMemo(() => {
    if (!currentProjectStats) return [];
    return currentProjectStats.expenseByCategory.slice(0, 8).map(c => ({
      name: c.category.length > 25 ? c.category.substring(0, 25) + '...' : c.category,
      amount: c.amount,
      percentage: c.percentage,
    }));
  }, [currentProjectStats]);

  // Key construction suppliers / subcontractors for this project
  const supplierSummary = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    currentProjectTransactions.forEach(t => {
      if (t.credit <= 0) return;
      // Extract payee from description e.g. (101-01-014 บจก.ทวีกิจก่อสร้างสุรินทร์)
      const match = t.description.match(/\((\d{3}-\d{2}-\d{3}\s+[^)]+)\)/) || t.description.match(/\((บจก\.[^)]+|บจ\.[^)]+|หจก\.[^)]+|หจ\.[^)]+|บมจ\.[^)]+|นาย[^)]+|นาง[^)]+|น\.ส\.[^)]+)\)/);
      const name = match ? match[1] : (t.description.split('(')[0] || 'ผู้รับเหมา/ซัพพลายเออร์');
      if (!map.has(name)) {
        map.set(name, { total: 0, count: 0 });
      }
      const cur = map.get(name)!;
      cur.total += t.credit;
      cur.count += 1;
    });
    return Array.from(map.entries()).map(([name, val]) => ({
      name,
      total: val.total,
      count: val.count,
    })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [currentProjectTransactions]);

  const handleSelect = (pName: string) => {
    setActiveProject(pName);
    if (onSelectProject) onSelectProject(pName);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-blue-600" />
            <span>สรุปค่าใช้จ่ายและงบประมาณโครงการ (Project Costing)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            สรุปต้นทุนแยกตามสายทางก่อสร้าง, แพล้นท์ผสมแอสฟัลท์, อู่ซ่อมเครื่องจักร และสำนักงาน
          </p>
        </div>
      </div>

      {/* Project Selector Horizontal Scroll / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {projectSummaries.map((p) => {
          const isSelected = p.projectName === currentProjectStats?.projectName;
          return (
            <div
              key={p.projectName}
              onClick={() => handleSelect(p.projectName)}
              className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden ${
                isSelected
                  ? 'bg-blue-900 text-white border-blue-800 shadow-md ring-2 ring-blue-500'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  isSelected ? 'bg-blue-800 text-blue-200' : 'bg-slate-100 text-slate-700'
                }`}>
                  รหัส ({p.code})
                </span>
                <span className={`text-[11px] ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  {p.transactionCount} รายการ
                </span>
              </div>

              <h4 className={`text-xs font-bold mt-2 line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-900'}`} title={p.projectName}>
                {p.cleanName || p.projectName}
              </h4>

              <div className="mt-3 pt-2 border-t border-slate-200/20 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className={`text-[10px] block ${isSelected ? 'text-blue-300' : 'text-slate-400'}`}>
                    รายรับ
                  </span>
                  <span className={`font-bold ${isSelected ? 'text-emerald-300' : 'text-emerald-600'}`}>
                    {formatCurrency(p.totalIncome)}
                  </span>
                </div>
                <div>
                  <span className={`text-[10px] block ${isSelected ? 'text-blue-300' : 'text-slate-400'}`}>
                    รายจ่าย
                  </span>
                  <span className={`font-bold ${isSelected ? 'text-rose-300' : 'text-rose-600'}`}>
                    {formatCurrency(p.totalExpense)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Project Deep-Dive */}
      {currentProjectStats && (
        <div className="space-y-6">
          {/* Project Details Banner */}
          <div className="bg-linear-to-r from-slate-900 to-slate-800 text-white p-5 rounded-2xl border border-slate-700 shadow-md">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-2">
                  โครงการที่เลือก: รหัส ({currentProjectStats.code})
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {currentProjectStats.projectName}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  จำนวนรายการบัญชีที่บันทึก: {currentProjectStats.transactionCount} รายการ
                </p>
              </div>

              {/* KPI metrics for this project */}
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div className="bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">ค่างวดงาน / รายรับรวม</span>
                  <span className="text-base font-bold text-emerald-400">
                    {formatCurrency(currentProjectStats.totalIncome)}
                  </span>
                </div>
                <div className="bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">ต้นทุน & ค่าใช้จ่ายสะสม</span>
                  <span className="text-base font-bold text-rose-400">
                    {formatCurrency(currentProjectStats.totalExpense)}
                  </span>
                </div>
                <div className="bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">ผลต่างกระแสเงินสดโครงการ</span>
                  <span className={`text-base font-bold ${
                    currentProjectStats.netMargin >= 0 ? 'text-blue-300' : 'text-amber-300'
                  }`}>
                    {formatCurrency(currentProjectStats.netMargin)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Project Cost Breakdown Chart & Major Subcontractors */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Cost Categories Bar Chart */}
            <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <h4 className="text-base font-bold text-slate-900 mb-1">
                การกระจายตัวของหมวดหมู่ต้นทุนในโครงการ
              </h4>
              <p className="text-xs text-slate-500 mb-4">
                จำแนกตามงานโครงสร้างสะพาน, กำแพงกันดิน, วัสดุคอนกรีต/เหล็ก, ค่าน้ำมัน และงานผู้รับเหมา
              </p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f1f5f9" />
                    <XAxis 
                      type="number" 
                      tickFormatter={(v) => `฿${(v / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 10, fill: '#64748b' }}
                    />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      width={130}
                      tick={{ fontSize: 10, fill: '#334155' }}
                    />
                    <Tooltip 
                      formatter={(value: any) => [formatCurrency(Number(value)), 'ยอดค่าใช้จ่าย']}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px' }}
                    />
                    <Bar dataKey="amount" fill="#2563eb" radius={[0, 4, 4, 0]}>
                      {costChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Major Suppliers & Subcontractors in this project */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col">
              <h4 className="text-base font-bold text-slate-900 mb-1">
                คู่ค้าและผู้รับเหมาหลัก (Suppliers)
              </h4>
              <p className="text-xs text-slate-500 mb-3">
                ผู้รับจ้างช่วงและผู้จัดหาวัสดุยอดสูงสุดในโครงการ
              </p>

              <div className="space-y-2 overflow-y-auto max-h-72 pr-1 text-xs">
                {supplierSummary.length === 0 ? (
                  <p className="text-slate-400 text-center py-6">ไม่มีข้อมูลคู่ค้า</p>
                ) : (
                  supplierSummary.map((s, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="font-semibold text-slate-900 block truncate" title={s.name}>
                          {s.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {s.count} รายการบิล
                        </span>
                      </div>
                      <span className="font-bold text-slate-800 font-mono shrink-0">
                        {formatCurrency(s.total)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Project Specific Ledger Table */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h4 className="text-base font-bold text-slate-900 mb-1">
              รายการบัญชีในโครงการนี้ ({currentProjectTransactions.length} รายการ)
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              สมุดบัญชีรายรับ-รายจ่ายที่ผูกกับ {currentProjectStats.cleanName}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                    <th className="py-2.5 px-3">วันที่</th>
                    <th className="py-2.5 px-3">เลขที่เอกสาร</th>
                    <th className="py-2.5 px-3">รายละเอียด</th>
                    <th className="py-2.5 px-3">หมวดหมู่/BOQ</th>
                    <th className="py-2.5 px-3 text-right">รายรับ (Dr.)</th>
                    <th className="py-2.5 px-3 text-right">รายจ่าย (Cr.)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentProjectTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/60">
                      <td className="py-2 px-3 whitespace-nowrap font-medium text-slate-900">{tx.date}</td>
                      <td className="py-2 px-3 whitespace-nowrap font-mono text-slate-600">{tx.docNo || '-'}</td>
                      <td className="py-2 px-3 max-w-sm">
                        <div className="font-medium text-slate-800">{tx.description}</div>
                        {tx.remarks && <div className="text-[10px] text-slate-400">{tx.remarks}</div>}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-medium">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-emerald-600 whitespace-nowrap">
                        {tx.debit > 0 ? formatCurrency(tx.debit) : '-'}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-rose-600 whitespace-nowrap">
                        {tx.credit > 0 ? formatCurrency(tx.credit) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
