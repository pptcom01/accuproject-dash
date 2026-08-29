import { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { 
  formatCurrency, 
  computeOverallStats, 
  computeProjectSummaries, 
  computeAccountBalances, 
  computeMonthlyFinancials 
} from '../utils/accounting';
import { 
  Sparkles, 
  X, 
  CheckCircle, 
  AlertTriangle, 
  Lightbulb, 
  TrendingUp,
  HardHat,
  ShieldCheck
} from 'lucide-react';
import { BTCLogo } from './BTCLogo';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onApplyAction?: (action: string) => void;
}

export function AIAssistantModal({
  isOpen,
  onClose,
  transactions,
  onApplyAction
}: AIAssistantModalProps) {
  const [activeTab, setActiveTab] = useState<'insights' | 'burnrate' | 'project_analysis'>('insights');

  const stats = useMemo(() => computeOverallStats(transactions), [transactions]);
  const projectSummaries = useMemo(() => computeProjectSummaries(transactions), [transactions]);
  const accountBalances = useMemo(() => computeAccountBalances(transactions), [transactions]);
  const monthlyFinancials = useMemo(() => computeMonthlyFinancials(transactions), [transactions]);

  // Total liquidity
  const totalCash = useMemo(() => {
    return accountBalances.reduce((sum, a) => sum + a.calculatedBalance, 0);
  }, [accountBalances]);

  // Average monthly burn rate
  const averageMonthlyExpense = useMemo(() => {
    if (monthlyFinancials.length === 0) return 0;
    const totalExp = monthlyFinancials.reduce((sum, m) => sum + m.expense, 0);
    return totalExp / monthlyFinancials.length;
  }, [monthlyFinancials]);

  // Largest expense project
  const topCostProject = useMemo(() => {
    if (projectSummaries.length === 0) return null;
    return [...projectSummaries].sort((a, b) => b.totalExpense - a.totalExpense)[0];
  }, [projectSummaries]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 flex flex-col max-h-[90vh]">
        
        {/* Header - Light BTC Theme */}
        <div className="bg-linear-to-r from-emerald-50 via-white to-blue-50 border-b border-emerald-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#009540]">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span>AI ที่ปรึกษาบัญชีและการเงิน</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-[#005aa9] font-bold border border-blue-200">
                  BTC ERP
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                วิเคราะห์กระแสเงินสด, สภาพคล่อง, และงบประมาณโครงการก่อสร้าง
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-4 pt-2 gap-2 text-xs font-bold overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('insights')}
            className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'insights'
                ? 'border-[#009540] text-[#009540]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            💡 ข้อสรุป & ข้อเสนอแนะการเงิน
          </button>
          <button
            onClick={() => setActiveTab('burnrate')}
            className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'burnrate'
                ? 'border-[#005aa9] text-[#005aa9]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔥 สภาพคล่อง & อัตราการใช้เงิน (Burn Rate)
          </button>
          <button
            onClick={() => setActiveTab('project_analysis')}
            className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'project_analysis'
                ? 'border-[#005aa9] text-[#005aa9]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🚧 วิเคราะห์กำไรแต่ละโครงการ
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 space-y-4 overflow-y-auto text-xs text-slate-700">
          
          {/* 1. Insights */}
          {activeTab === 'insights' && (
            <div className="space-y-4">
              
              {/* Cash Flow Summary */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#009540] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-900">
                      สุขภาพกระแสเงินสดจากการดำเนินงาน (Operating Cash Flow)
                    </h4>
                    <p className="text-emerald-800 mt-1 leading-relaxed text-xs">
                      รายรับรวมจากการส่งมอบงานและตั๋ว P/N อยู่ที่ <span className="font-bold">{formatCurrency(stats.totalIncome)}</span> เทียบกับรายจ่ายดำเนินงานสะสม <span className="font-bold">{formatCurrency(stats.totalExpense)}</span> ส่งผลให้บริษัทมีกำไรส่วนต่างกระแสเงินสดสุทธิ <span className="font-bold text-[#009540]">{formatCurrency(stats.netOperatingProfit)}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Major Cost Alert */}
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-900">
                      จุดที่ต้องควบคุมต้นทุน (Cost Control Focus)
                    </h4>
                    <p className="text-amber-800 mt-1 leading-relaxed text-xs">
                      โครงการ <span className="font-bold">{topCostProject?.cleanName || 'ทล.24 ตอน 2'}</span> มีการเบิกจ่ายค่าใช้จ่ายสูงสุด คิดเป็นสัดส่วนมากกว่า 75% ของงบประมาณรวม โดยเฉพาะหมวดคอนกรีตผสมเสร็จ, ผลงานผู้รับเหมาช่วงงานสะพาน, และค่าน้ำมันเชื้อเพลิง แนะนำให้เร่งส่งมอบงานค่างวดถัดไปเพื่อรักษาสภาพคล่อง
                    </p>
                  </div>
                </div>
              </div>

              {/* Actionable Recommendations */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                <h4 className="text-sm font-bold text-blue-950 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-[#005aa9]" />
                  <span>ข้อเสนอแนะเชิงกลยุทธ์สำหรับ บุรีรัมย์ธงชัยก่อสร้าง</span>
                </h4>
                <ul className="list-disc list-inside space-y-1.5 text-blue-900 leading-relaxed text-xs font-medium">
                  <li><strong>เร่งติดตามค่างวดงานทางหลวง:</strong> ประสานงานตรวจรับงานงวดที่ 4-5 ของโครงการ ทล.24 เพื่อรับเงินโอนเข้าบัญชี KTB BTC</li>
                  <li><strong>บริหารตั๋วสัญญาใช้เงิน (P/N):</strong> วางแผน Rollover ตั๋ว P/N และตรวจสอบดอกเบี้ย OD บัญชี BBL ไม่ให้เกินเพดานที่ได้รับอนุมัติ</li>
                  <li><strong>เช็คลิสต์ภาษี ภ.ง.ด.1, 3, 53 & ภ.พ.30:</strong> ยื่นแบบและชำระตามกำหนดผ่าน e-Filing เพื่อหลีกเลี่ยงเงินเพิ่ม 1.5% ต่อเดือน</li>
                </ul>
              </div>
            </div>
          )}

          {/* 2. Burn Rate & Cash Runway */}
          {activeTab === 'burnrate' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-bold uppercase">รายจ่ายเฉลี่ยต่อเดือน (Burn Rate)</span>
                  <span className="text-lg font-extrabold text-rose-600 font-mono mt-1 block">
                    {formatCurrency(averageMonthlyExpense)}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1 block">รวมวัสดุ, ค่าแรง, น้ำมัน และภาษี</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-bold uppercase">ยอดเงินสดคงเหลือทุกบัญชี</span>
                  <span className="text-lg font-extrabold text-[#005aa9] font-mono mt-1 block">
                    {formatCurrency(totalCash)}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1 block">รวม KTB, BBL และ กองทุน KTSV</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                <h4 className="font-bold text-sm text-blue-950 mb-1">
                  การประเมินสภาพคล่องทางการเงิน
                </h4>
                <p className="leading-relaxed text-blue-800">
                  ด้วยโมเดลการเบิกจ่ายงานก่อสร้างทางหลวง บริษัทพึ่งพากระแสเงินสดจากการวางตั๋วสัญญาใช้เงิน (P/N) และค่างวดงานที่จ่ายเป็นงวดๆ การกระจายการใช้วงเงินระหว่าง KTB และ BBL ช่วยรองรับการสั่งซื้อวัสดุจำนวนมากได้ต่อเนื่อง
                </p>
              </div>
            </div>
          )}

          {/* 3. Project Analysis */}
          {activeTab === 'project_analysis' && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900">ผลการประเมินมาร์จิ้นแยกตามโครงการ</h4>
              
              <div className="space-y-2">
                {projectSummaries.map((p, idx) => {
                  const profitRatio = p.totalIncome > 0 ? ((p.netMargin / p.totalIncome) * 100).toFixed(1) : '0';
                  return (
                    <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="font-bold text-slate-900 block truncate text-xs">
                          {p.cleanName || p.projectName}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          รายรับ {formatCurrency(p.totalIncome)} | รายจ่าย {formatCurrency(p.totalExpense)}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-xs font-bold font-mono ${
                          p.netMargin >= 0 ? 'text-[#009540]' : 'text-amber-600'
                        }`}>
                          {formatCurrency(p.netMargin)}
                        </span>
                        {p.totalIncome > 0 && (
                          <span className="text-[10px] text-slate-500 block font-medium">
                            มาร์จิ้น {profitRatio}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs">
          <span className="text-slate-500 text-[11px] font-medium">
            บจก. บุรีรัมย์ธงชัยก่อสร้าง - AI Financial Engine
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#005aa9] hover:bg-[#004a8c] text-white font-bold cursor-pointer transition-colors shadow-xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
