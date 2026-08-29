import { useMemo } from 'react';
import { Transaction, ViewTab } from '../types';
import { 
  formatCurrency, 
  computeOverallStats, 
  computeProjectSummaries, 
  computeAccountBalances, 
  computeMonthlyFinancials, 
  computeExpenseCategories 
} from '../utils/accounting';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  HardHat, 
  ArrowUpRight, 
  ArrowDownRight, 
  CalendarClock, 
  FileCheck,
  ChevronRight,
  ShieldCheck,
  Phone,
  Building2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { BTCLogo } from './BTCLogo';

interface DashboardViewProps {
  transactions: Transaction[];
  onNavigateTab: (tab: ViewTab) => void;
  onFilterProject?: (projectName: string) => void;
}

const COLORS = ['#005aa9', '#009540', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b', '#d97706'];

export function DashboardView({ transactions, onNavigateTab, onFilterProject }: DashboardViewProps) {
  const stats = useMemo(() => computeOverallStats(transactions), [transactions]);
  const projectStats = useMemo(() => computeProjectSummaries(transactions), [transactions]);
  const accountBalances = useMemo(() => computeAccountBalances(transactions), [transactions]);
  const monthlyData = useMemo(() => computeMonthlyFinancials(transactions), [transactions]);
  const categoryData = useMemo(() => computeExpenseCategories(transactions), [transactions]);

  // Recent 8 transactions
  const recentTransactions = useMemo(() => {
    return [...transactions].slice(-8).reverse();
  }, [transactions]);

  // Format Recharts data
  const chartMonthlyData = monthlyData.slice(-8).map(m => ({
    name: m.displayMonth,
    'รายรับ (Dr.)': m.income,
    'รายจ่าย (Cr.)': m.expense,
    'กระแสเงินสดสุทธิ': m.netCashFlow,
  }));

  const pieData = categoryData.slice(0, 7).map(c => ({
    name: c.category,
    value: c.amount,
  }));

  return (
    <div className="space-y-6 pb-12">
      
      {/* Welcome & Brand Banner (Light Mode with BTC Green & Blue accents) */}
      <div className="bg-linear-to-r from-emerald-50/80 via-white to-blue-50/80 text-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs border border-emerald-200/80">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          
          <div className="flex items-start gap-4">
            <BTCLogo size="lg" showText={false} />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#009540] text-white shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  ระบบการเงิน & โครงการก่อสร้าง
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-[#005aa9] border border-blue-200">
                  บจก. บุรีรัมย์ธงชัยก่อสร้าง & กิจการร่วมค้า
                </span>
                <span className="text-xs font-semibold text-[#009540] flex items-center gap-1">
                  <Phone className="w-3 h-3" /> 044-611835
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                ภาพรวมสถานะการเงิน & สรุปโครงการก่อสร้าง
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                ระบบรายงานกระแสเงินสด ค่างวดงานทางหลวง ทะเบียนเช็ค ยอดเงินคงเหลือทุกบัญชีธนาคาร ภาษีสรรพากร และงานบัญชี
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => onNavigateTab('reports')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileCheck className="w-4 h-4 text-[#005aa9]" />
              <span>พิมพ์รายงานงบ P&L</span>
            </button>
            <button
              onClick={() => onNavigateTab('todoist')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#009540] hover:bg-[#007f36] text-white shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CalendarClock className="w-4 h-4 text-white" />
              <span>เช็คงานภาษี & กำหนดการ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Income */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-emerald-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">รายรับรวมทั้งหมด (Inflow)</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#009540] flex items-center justify-center border border-emerald-100">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {formatCurrency(stats.totalIncome)}
            </h3>
            <div className="flex items-center gap-1 text-xs text-[#009540] font-semibold mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>ค่างวดงาน, ตั๋ว P/N, ดอกเบี้ย, รับคืน</span>
            </div>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-rose-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">รายจ่ายรวมทั้งหมด (Outflow)</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {formatCurrency(stats.totalExpense)}
            </h3>
            <div className="flex items-center gap-1 text-xs text-rose-600 font-semibold mt-1">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>วัสดุก่อสร้าง, ผู้รับเหมา, น้ำมัน, ค่าแรง</span>
            </div>
          </div>
        </div>

        {/* Net Profit / Cash Margin */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">กระแสเงินสดสุทธิ (Net Margin)</span>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              stats.netOperatingProfit >= 0 ? 'bg-blue-50 text-[#005aa9] border-blue-100' : 'bg-amber-50 text-amber-600 border-amber-100'
            }`}>
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className={`text-xl sm:text-2xl font-black tracking-tight ${
              stats.netOperatingProfit >= 0 ? 'text-[#005aa9]' : 'text-amber-700'
            }`}>
              {formatCurrency(stats.netOperatingProfit)}
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              ผลต่างรายรับ - รายจ่ายจากการดำเนินงาน
            </p>
          </div>
        </div>

        {/* Active Projects Count & Quick Bank Sum */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">โครงการและหน่วยงาน ({projectStats.length})</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#009540] flex items-center justify-center border border-emerald-100">
              <HardHat className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {projectStats.length} สายทาง / ไซต์
            </h3>
            <div className="flex items-center justify-between text-xs text-slate-500 mt-1 font-medium">
              <span>ยอดตั้งต้น: {formatCurrency(stats.initialBalance)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Trend Chart (2 columns) */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                แนวโน้มรายรับ - รายจ่าย ประจำเดือน (Cash Flow Trend)
              </h3>
              <p className="text-xs text-slate-500">
                เปรียบเทียบยอดรับค่างวดงานและค่าใช้จ่ายโครงการก่อสร้าง
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('reports')}
              className="text-xs text-[#005aa9] hover:text-blue-800 font-bold flex items-center gap-0.5 cursor-pointer"
            >
              <span>ดูรายงานเต็ม</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartMonthlyData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis 
                  tickFormatter={(val) => `฿${(val / 1000000).toFixed(0)}M`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip 
                  formatter={(value: any) => [formatCurrency(Number(value)), '']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="รายรับ (Dr.)" fill="#009540" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="รายจ่าย (Cr.)" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Category Breakdown Donut Chart (1 column) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                สัดส่วนหมวดค่าใช้จ่ายหลัก
              </h3>
              <p className="text-xs text-slate-500">
                จำแนกตามต้นทุนวัสดุ, ผู้รับเหมา, น้ำมัน, ค่าแรง
              </p>
            </div>
          </div>

          <div className="h-56 w-full relative shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: any) => [formatCurrency(Number(val)), '']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend Table */}
          <div className="mt-auto space-y-1.5 text-xs max-h-40 overflow-y-auto pr-1">
            {categoryData.slice(0, 5).map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-slate-700 truncate font-semibold">{cat.category}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-slate-900">{formatCurrency(cat.amount)}</span>
                  <span className="text-[10px] text-slate-500 w-9 text-right font-medium">({cat.percentage.toFixed(1)}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Status Cards & Bank Accounts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Project Cost Summary Grid (2 columns) */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                สรุปผลการดำเนินงานแยกตามโครงการก่อสร้าง
              </h3>
              <p className="text-xs text-slate-500">
                คลิกที่โครงการเพื่อดูรายละเอียดค่าใช้จ่ายและงบประมาณย่อย
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('projects')}
              className="text-xs text-[#005aa9] hover:text-blue-800 font-bold flex items-center gap-0.5 cursor-pointer"
            >
              <span>ดูโครงการทั้งหมด</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {projectStats.slice(0, 4).map((p, idx) => (
              <div 
                key={idx}
                onClick={() => {
                  if (onFilterProject) onFilterProject(p.projectName);
                  onNavigateTab('projects');
                }}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#005aa9] hover:shadow-xs bg-slate-50/60 hover:bg-blue-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#005aa9] mb-1">
                      รหัส ({p.code})
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-[#005aa9] transition-colors">
                      {p.cleanName || p.projectName}
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0 font-medium">
                    {p.transactionCount} รายการ
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 block">รายรับรวม</span>
                    <span className="font-bold text-[#009540]">
                      {formatCurrency(p.totalIncome)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">รายจ่ายสะสม</span>
                    <span className="font-bold text-rose-600">
                      {formatCurrency(p.totalExpense)}
                    </span>
                  </div>
                </div>

                {/* Top expense category in this project */}
                {p.expenseByCategory.length > 0 && (
                  <div className="mt-2 text-[11px] text-slate-600 flex items-center justify-between bg-white px-2 py-1 rounded-md border border-slate-200/70">
                    <span className="truncate">ค่าใช้จ่ายสูงสุด: {p.expenseByCategory[0].category}</span>
                    <span className="font-bold text-slate-800 ml-1 shrink-0">{formatCurrency(p.expenseByCategory[0].amount)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bank & Financial Liquidity Status (1 column) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                สถานะบัญชีธนาคาร & กองทุน
              </h3>
              <p className="text-xs text-slate-500">
                ยอดคงเหลือสุทธิและบัญชีกิจการร่วมค้า
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="text-xs text-[#005aa9] hover:text-blue-800 font-bold cursor-pointer"
            >
              <span>จัดการ</span>
            </button>
          </div>

          <div className="space-y-2.5 overflow-y-auto flex-1 max-h-80 pr-1">
            {accountBalances.map((acc, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#005aa9] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                      {acc.bankCode.includes('KTB') ? 'KTB' : 'BBL'}
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 truncate">
                        {acc.accountName.split(' ')[0]} {acc.accountName.split(' ')[1] || ''}
                      </h5>
                      <span className="text-[10px] text-slate-500 block truncate">
                        {acc.company}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-xs font-bold ${
                      acc.calculatedBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
                    }`}>
                      {formatCurrency(acc.calculatedBalance)}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {acc.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Intercompany Note */}
          <div className="mt-4 p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-950">
            <div className="flex items-center gap-1.5 font-bold text-[#009540] mb-1">
              <ShieldCheck className="w-4 h-4 text-[#009540]" />
              <span>การบริหารเงินยืมระหว่างกิจการ (Intercompany)</span>
            </div>
            <p className="text-[11px] text-emerald-900 leading-relaxed font-medium">
              มีการหมุนเวียนเงินกู้ยืมและเงินทดรองระหว่าง บจก.บุรีรัมย์ธงชัย และ กิจการร่วมค้า BTCP / BTC-PC เพื่อบริหารสภาพคล่องโครงการทางหลวง
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              รายการบันทึกล่าสุด (Recent Ledger Transactions)
            </h3>
            <p className="text-xs text-slate-500">
              รายการเคลื่อนไหวรายรับและรายจ่ายล่าสุดในสมุดบัญชี
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('transactions')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#005aa9] bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-200"
          >
            ดูสมุดบัญชีทั้งหมด ({transactions.length})
          </button>
        </div>

        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 font-bold bg-slate-50">
                <th className="py-2.5 px-3">วันที่</th>
                <th className="py-2.5 px-3">เลขที่เอกสาร</th>
                <th className="py-2.5 px-3">บริษัท / บัญชี</th>
                <th className="py-2.5 px-3">รายละเอียดรายการ</th>
                <th className="py-2.5 px-3">โครงการ</th>
                <th className="py-2.5 px-3 text-right">รายรับ (Dr.)</th>
                <th className="py-2.5 px-3 text-right">รายจ่าย (Cr.)</th>
                <th className="py-2.5 px-3 text-right">ยอดคงเหลือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 whitespace-nowrap font-semibold text-slate-900">
                    {tx.date}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {tx.docNo ? (
                      <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-800 font-medium border border-slate-200">
                        {tx.docNo}
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 max-w-xs truncate">
                    <span className="font-bold text-slate-800 block truncate">{tx.company}</span>
                    <span className="text-[10px] text-slate-500 truncate block">{tx.account}</span>
                  </td>
                  <td className="py-2.5 px-3 max-w-md">
                    <span className="line-clamp-1 font-semibold text-slate-800">{tx.description}</span>
                    {tx.category && (
                      <span className="inline-block text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200 mr-1 mt-0.5">
                        {tx.category}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">
                    <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-[#005aa9] text-[11px] font-semibold border border-blue-100">
                      {tx.project.split(' ')[0]}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-[#009540]">
                    {tx.debit > 0 ? formatCurrency(tx.debit) : '-'}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-rose-600">
                    {tx.credit > 0 ? formatCurrency(tx.credit) : '-'}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap text-slate-600 font-mono text-[11px] font-semibold">
                    {tx.runningBalance ? formatCurrency(tx.runningBalance) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
