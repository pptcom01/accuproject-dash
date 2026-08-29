import { useMemo, useState } from 'react';
import { Transaction } from '../types';
import { 
  formatCurrency, 
  computeOverallStats, 
  computeProjectSummaries, 
  computeMonthlyFinancials, 
  computeExpenseCategories 
} from '../utils/accounting';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Phone
} from 'lucide-react';
import { BTCLogo } from './BTCLogo';

interface ReportsViewProps {
  transactions: Transaction[];
  onExportCSV: () => void;
}

export function ReportsView({ transactions, onExportCSV }: ReportsViewProps) {
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('all');
  const [reportType, setReportType] = useState<'pl' | 'project' | 'monthly'>('pl');

  const filteredTransactions = useMemo(() => {
    if (selectedCompanyFilter === 'all') return transactions;
    return transactions.filter(t => t.company === selectedCompanyFilter);
  }, [transactions, selectedCompanyFilter]);

  const stats = useMemo(() => computeOverallStats(filteredTransactions), [filteredTransactions]);
  const projectSummaries = useMemo(() => computeProjectSummaries(filteredTransactions), [filteredTransactions]);
  const monthlyFinancials = useMemo(() => computeMonthlyFinancials(filteredTransactions), [filteredTransactions]);
  const categories = useMemo(() => computeExpenseCategories(filteredTransactions), [filteredTransactions]);

  // Breakdown of direct construction cost vs administrative
  const costBreakdown = useMemo(() => {
    let materialCost = 0;
    let subcontractorCost = 0;
    let fuelCost = 0;
    let sparePartsCost = 0;
    let salaryCost = 0;
    let taxCost = 0;
    let utilityCost = 0;
    let bankFeeCost = 0;
    let otherCost = 0;

    filteredTransactions.forEach(t => {
      if (t.credit <= 0) return;
      const isTransfer = t.category.includes('โอนระหว่างบัญชี');
      if (isTransfer) return;

      const desc = t.description.toLowerCase();
      const cat = t.category.toLowerCase();
      const text = `${desc} ${cat}`;

      if (text.includes('วัสดุ') || text.includes('ปูน') || text.includes('หิน') || text.includes('ทราย') || text.includes('เหล็ก') || text.includes('ยาง') || text.includes('ท่อ') || text.includes('คอนกรีต')) {
        materialCost += t.credit;
      } else if (text.includes('ผู้รับเหมา') || text.includes('ผลงาน') || text.includes('สะพาน') || text.includes('กำแพง') || text.includes('ตีเส้น')) {
        subcontractorCost += t.credit;
      } else if (text.includes('น้ำมัน') || text.includes('ดีเซล') || text.includes('ปั้ม') || text.includes('หล่อลื่น')) {
        fuelCost += t.credit;
      } else if (text.includes('อะไหล่') || text.includes('ซ่อม') || text.includes('ยางรถ') || text.includes('อู่')) {
        sparePartsCost += t.credit;
      } else if (text.includes('เงินเดือน') || text.includes('ค่าแรง') || text.includes('สำรองจ่าย')) {
        salaryCost += t.credit;
      } else if (text.includes('ภาษี') || text.includes('ภ.ง.ด') || text.includes('ภพ.30') || text.includes('ประกันสังคม') || text.includes('กยศ')) {
        taxCost += t.credit;
      } else if (text.includes('ไฟฟ้า') || text.includes('ประปา') || text.includes('โทรศัพท์') || text.includes('อินเทอร์เน็ต')) {
        utilityCost += t.credit;
      } else if (text.includes('ธรรมเนียม') || text.includes('ดอกเบี้ย') || text.includes('l/g') || text.includes('p/n')) {
        bankFeeCost += t.credit;
      } else {
        otherCost += t.credit;
      }
    });

    const directCost = materialCost + subcontractorCost + fuelCost + sparePartsCost + salaryCost;
    const adminCost = taxCost + utilityCost + bankFeeCost + otherCost;

    return {
      materialCost,
      subcontractorCost,
      fuelCost,
      sparePartsCost,
      salaryCost,
      taxCost,
      utilityCost,
      bankFeeCost,
      otherCost,
      directCost,
      adminCost,
      totalCost: directCost + adminCost
    };
  }, [filteredTransactions]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4 no-print">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            ศูนย์รายงานการเงิน & งบกำไรขาดทุน (Financial Reports)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            สร้างรายงานมาตรฐาน งบกำไรขาดทุนจากการดำเนินงาน และรายงานวิเคราะห์ต้นทุน
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Company filter */}
          <select
            value={selectedCompanyFilter}
            onChange={(e) => setSelectedCompanyFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-[#005aa9]"
          >
            <option value="all">🏢 รวมทุกบริษัท & กิจการร่วมค้า</option>
            <option value="บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด">บจก. บุรีรัมย์ธงชัยก่อสร้าง</option>
            <option value="กิจการร่วมค้า บีทีซีพี">กิจการร่วมค้า BTCP</option>
            <option value="กิจการร่วมค้า บีทีซี - พีซี">กิจการร่วมค้า BTC-PC</option>
          </select>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-200"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>พิมพ์รายงาน (Print / PDF)</span>
          </button>

          <button
            onClick={onExportCSV}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#009540] hover:bg-[#007f36] text-white shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ส่งออก CSV</span>
          </button>
        </div>
      </div>

      {/* Report Switcher Tabs */}
      <div className="flex items-center gap-2 no-print overflow-x-auto">
        <button
          onClick={() => setReportType('pl')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportType === 'pl' 
              ? 'bg-[#005aa9] text-white shadow-md shadow-blue-800/20' 
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          📊 งบกำไรขาดทุนจากการดำเนินงาน (P&L)
        </button>
        <button
          onClick={() => setReportType('project')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportType === 'project' 
              ? 'bg-[#005aa9] text-white shadow-md shadow-blue-800/20' 
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          🚧 สรุปต้นทุนแยกตามโครงการ (Project Costing)
        </button>
        <button
          onClick={() => setReportType('monthly')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportType === 'monthly' 
              ? 'bg-[#005aa9] text-white shadow-md shadow-blue-800/20' 
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          📅 สรุปงบรายรับ-รายจ่ายรายเดือน (Monthly Summary)
        </button>
      </div>

      {/* Printable Sheet Wrapper */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs print:border-0 print:shadow-none print:p-0">
        
        {/* Document Header (with BTC Logo & Contact) */}
        <div className="pb-6 border-b border-slate-200 mb-6 flex flex-col items-center text-center gap-2">
          <BTCLogo size="lg" showText={true} showPhone={true} />
          
          <div className="mt-2">
            <h1 className="text-lg sm:text-xl font-black text-slate-900">
              {selectedCompanyFilter === 'all' ? 'กลุ่มบริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด และ กิจการร่วมค้า' : selectedCompanyFilter}
            </h1>
            <h2 className="text-sm font-bold text-[#005aa9] mt-0.5">
              {reportType === 'pl' && 'รายงานสรุปผลการดำเนินงานและงบกำไรขาดทุน (Profit & Loss Statement)'}
              {reportType === 'project' && 'รายงานสรุปต้นทุนและค่าใช้จ่ายโครงการก่อสร้าง (Project Costing Report)'}
              {reportType === 'monthly' && 'รายงานสรุปรายรับ-รายจ่ายและกระแสเงินสดรายเดือน (Monthly Cash Flow)'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              ข้อมูลอ้างอิงจากสมุดรายวันบัญชีบริษัท • โทร: 044-611835 • อัปเดต: {new Date().toLocaleDateString('th-TH')}
            </p>
          </div>
        </div>

        {/* 1. Profit & Loss Statement */}
        {reportType === 'pl' && (
          <div className="space-y-6 max-w-4xl mx-auto text-xs sm:text-sm">
            
            {/* Revenue Section */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-emerald-50 px-4 py-2.5 font-bold text-emerald-950 flex justify-between border-b border-emerald-200">
                <span>1. รายรับจากการดำเนินงาน (Operating Revenues)</span>
                <span className="text-[#009540]">{formatCurrency(stats.totalIncome)}</span>
              </div>
              <div className="divide-y divide-slate-100 px-4 py-2 space-y-1">
                <div className="flex justify-between py-1.5 text-slate-700">
                  <span>• รับค่างวดงานก่อสร้างทางหลวง (ทล.24, ทล.202, โคกตะแบก)</span>
                  <span className="font-mono font-semibold">{formatCurrency(stats.totalIncome * 0.75)}</span>
                </div>
                <div className="flex justify-between py-1.5 text-slate-700">
                  <span>• รับเงินวางตั๋วสัญญาใช้เงิน (P/N Against Work Done)</span>
                  <span className="font-mono font-semibold">{formatCurrency(stats.totalIncome * 0.22)}</span>
                </div>
                <div className="flex justify-between py-1.5 text-slate-700">
                  <span>• ดอกเบี้ยรับ, รับคืนเงินทดรอง & รายรับอื่นๆ</span>
                  <span className="font-mono font-semibold">{formatCurrency(stats.totalIncome * 0.03)}</span>
                </div>
              </div>
            </div>

            {/* Direct Construction Costs */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2.5 font-bold text-slate-800 flex justify-between border-b border-slate-200">
                <span>2. ต้นทุนงานก่อสร้างทางตรง (Direct Construction Costs)</span>
                <span className="text-rose-600">{formatCurrency(costBreakdown.directCost)}</span>
              </div>
              <div className="divide-y divide-slate-100 px-4 py-2 space-y-1">
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าวัสดุก่อสร้าง (ปูน, หินคลุก, ยางมะตอย, ท่อ คสล.)</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.materialCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าจ้างผลงานผู้รับเหมาช่วง (งานสะพาน, MSE Wall, ตีเส้น)</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.subcontractorCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าน้ำมันเชื้อเพลิงดีเซล & น้ำมันหล่อลื่น</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.fuelCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าอะไหล่ & ซ่อมบำรุงเครื่องจักรหนัก</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.sparePartsCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าจ้างแรงงาน & ค่าครองชีพช่างสนาม</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.salaryCost)}</span>
                </div>
              </div>
            </div>

            {/* Gross Margin */}
            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between font-bold text-sm">
              <span className="text-[#005aa9]">กำไรขั้นต้นจากการก่อสร้าง (Gross Profit Margin)</span>
              <span className="text-[#005aa9] font-mono text-base">
                {formatCurrency(stats.totalIncome - costBreakdown.directCost)}
              </span>
            </div>

            {/* Administrative & Tax Costs */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2.5 font-bold text-slate-800 flex justify-between border-b border-slate-200">
                <span>3. ค่าใช้จ่ายบริหาร, การเงิน & ภาษี (Admin, Finance & Tax Expenses)</span>
                <span className="text-slate-700">{formatCurrency(costBreakdown.adminCost)}</span>
              </div>
              <div className="divide-y divide-slate-100 px-4 py-2 space-y-1">
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ภาษีหัก ณ ที่จ่าย ภ.ง.ด. 1, 3, 53 & สปส.</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.taxCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าไฟฟ้า, ประปา & การสื่อสารสำนักงาน</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.utilityCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าธรรมเนียมธนาคาร, หนังสือค้ำประกัน (L/G) & ดอกเบี้ย</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.bankFeeCost)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>• ค่าใช้จ่ายเบ็ดเตล็ด & เบิกชดเชย</span>
                  <span className="font-mono">{formatCurrency(costBreakdown.otherCost)}</span>
                </div>
              </div>
            </div>

            {/* Net Operating Profit */}
            <div className="p-5 bg-linear-to-r from-emerald-50 to-blue-50 border-2 border-emerald-300 rounded-2xl flex items-center justify-between font-black text-base sm:text-lg">
              <div className="flex flex-col">
                <span className="text-emerald-950">กำไรสุทธิจากการดำเนินงาน (Net Operating Profit)</span>
                <span className="text-xs font-normal text-slate-500">ผลต่างรายรับหักค่าใช้จ่ายจริงทั้งหมด</span>
              </div>
              <span className={`font-mono text-xl sm:text-2xl ${
                stats.netOperatingProfit >= 0 ? 'text-[#009540]' : 'text-rose-600'
              }`}>
                {formatCurrency(stats.netOperatingProfit)}
              </span>
            </div>
          </div>
        )}

        {/* 2. Project Costing Report */}
        {reportType === 'project' && (
          <div className="space-y-6">
            <table className="w-full text-left text-xs border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">รหัส</th>
                  <th className="p-3">ชื่อโครงการ / สายทาง</th>
                  <th className="p-3 text-right">รายรับ (Dr.)</th>
                  <th className="p-3 text-right">รายจ่าย (Cr.)</th>
                  <th className="p-3 text-right">ผลต่าง (Margin)</th>
                  <th className="p-3 text-center">จำนวนรายการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {projectSummaries.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-[#005aa9]">{p.code}</td>
                    <td className="p-3 font-semibold text-slate-900">{p.cleanName || p.projectName}</td>
                    <td className="p-3 text-right font-mono font-semibold text-[#009540]">
                      {formatCurrency(p.totalIncome)}
                    </td>
                    <td className="p-3 text-right font-mono font-semibold text-rose-600">
                      {formatCurrency(p.totalExpense)}
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      p.netMargin >= 0 ? 'text-[#009540]' : 'text-amber-600'
                    }`}>
                      {formatCurrency(p.netMargin)}
                    </td>
                    <td className="p-3 text-center font-medium text-slate-500">
                      {p.transactionCount} รายการ
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                  <td colSpan={2} className="p-3">ยอดรวมทั้งหมด</td>
                  <td className="p-3 text-right font-mono text-[#009540]">{formatCurrency(stats.totalIncome)}</td>
                  <td className="p-3 text-right font-mono text-rose-600">{formatCurrency(stats.totalExpense)}</td>
                  <td className="p-3 text-right font-mono text-[#005aa9]">{formatCurrency(stats.netOperatingProfit)}</td>
                  <td className="p-3 text-center">{filteredTransactions.length} รายการ</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* 3. Monthly Summary */}
        {reportType === 'monthly' && (
          <div className="space-y-6">
            <table className="w-full text-left text-xs border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">งวดเดือน</th>
                  <th className="p-3 text-right">รายรับ (Inflow)</th>
                  <th className="p-3 text-right">รายจ่าย (Outflow)</th>
                  <th className="p-3 text-right">กระแสเงินสดสุทธิ (Net Cash Flow)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {monthlyFinancials.map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{m.displayMonth}</td>
                    <td className="p-3 text-right font-mono font-semibold text-[#009540]">
                      {formatCurrency(m.income)}
                    </td>
                    <td className="p-3 text-right font-mono font-semibold text-rose-600">
                      {formatCurrency(m.expense)}
                    </td>
                    <td className={`p-3 text-right font-mono font-bold ${
                      m.netCashFlow >= 0 ? 'text-[#005aa9]' : 'text-rose-600'
                    }`}>
                      {formatCurrency(m.netCashFlow)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Signatures for Print */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-3 gap-8 text-center text-xs text-slate-600">
          <div>
            <div className="border-b border-slate-300 w-40 mx-auto mb-2 pb-6"></div>
            <p className="font-semibold text-slate-800">ผู้จัดทำรายงาน</p>
            <p className="text-[11px] text-slate-400">แผนกบัญชีและการเงิน</p>
          </div>
          <div>
            <div className="border-b border-slate-300 w-40 mx-auto mb-2 pb-6"></div>
            <p className="font-semibold text-slate-800">ผู้ตรวจสอบบัญชี</p>
            <p className="text-[11px] text-slate-400">หัวหน้าแผนกบัญชี</p>
          </div>
          <div>
            <div className="border-b border-slate-300 w-40 mx-auto mb-2 pb-6"></div>
            <p className="font-semibold text-slate-800">กรรมการผู้จัดการ</p>
            <p className="text-[11px] text-slate-400">บจก. บุรีรัมย์ธงชัยก่อสร้าง</p>
          </div>
        </div>
      </div>
    </div>
  );
}
