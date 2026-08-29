import { useMemo, useState } from 'react';
import { Transaction } from '../types';
import { formatCurrency } from '../utils/accounting';
import { 
  FileCheck2, 
  Receipt, 
  Calendar, 
  Building2, 
  ShieldCheck, 
  Users, 
  GraduationCap, 
  FileText,
  AlertCircle,
  Clock
} from 'lucide-react';

interface TaxSummaryViewProps {
  transactions: Transaction[];
}

export function TaxSummaryView({ transactions }: TaxSummaryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Filter all tax and compliance transactions
  const taxRecords = useMemo(() => {
    return transactions.filter(t => {
      const desc = t.description.toLowerCase();
      const cat = t.category.toLowerCase();
      return desc.includes('ภงด') || desc.includes('ภ.ง.ด') ||
             desc.includes('ภพ.30') || desc.includes('ภ.พ.30') ||
             desc.includes('ประกันสังคม') || desc.includes('กยศ') ||
             desc.includes('อากรแสตมป์') || desc.includes('อ.ส.9') ||
             desc.includes('ภาษี') || desc.includes('สรรพากร') ||
             cat.includes('ภาษี') || cat.includes('ประกันสังคม');
    }).map(t => {
      let taxType = 'ภาษีอื่นๆ';
      const desc = t.description;

      if (desc.includes('ภงด.1') || desc.includes('ภ.ง.ด.1')) taxType = 'ภ.ง.ด.1 (ภาษีเงินเดือน)';
      else if (desc.includes('ภงด.3') || desc.includes('ภ.ง.ด.3')) taxType = 'ภ.ง.ด.3 (หักบุคคลธรรมดา)';
      else if (desc.includes('ภงด.53') || desc.includes('ภ.ง.ด.53')) taxType = 'ภ.ง.ด.53 (หักนิติบุคคล)';
      else if (desc.includes('ภ.พ.30') || desc.includes('ภพ.30') || desc.includes('ภ.พ 30')) taxType = 'ภ.พ.30 (ภาษีมูลค่าเพิ่ม VAT)';
      else if (desc.includes('ประกันสังคม')) taxType = 'เงินสมทบประกันสังคม (สปส.)';
      else if (desc.includes('กยศ')) taxType = 'กองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.)';
      else if (desc.includes('ภงด.50') || desc.includes('ภ.ง.ด.50')) taxType = 'ภ.ง.ด.50 (ภาษีเงินได้นิติบุคคล)';
      else if (desc.includes('อากรแสตมป์') || desc.includes('อ.ส.9')) taxType = 'อากรแสตมป์สัญญาจ้าง (อ.ส.9)';

      return {
        ...t,
        taxType
      };
    });
  }, [transactions]);

  // Aggregate stats by tax type
  const taxGroupStats = useMemo(() => {
    const map = new Map<string, { totalPaid: number; totalRefund: number; count: number }>();
    taxRecords.forEach(t => {
      if (!map.has(t.taxType)) {
        map.set(t.taxType, { totalPaid: 0, totalRefund: 0, count: 0 });
      }
      const cur = map.get(t.taxType)!;
      cur.totalPaid += t.credit;
      cur.totalRefund += t.debit;
      cur.count += 1;
    });

    return Array.from(map.entries()).map(([taxType, val]) => ({
      taxType,
      totalPaid: val.totalPaid,
      totalRefund: val.totalRefund,
      netPaid: val.totalPaid - val.totalRefund,
      count: val.count
    })).sort((a, b) => b.totalPaid - a.totalPaid);
  }, [taxRecords]);

  // Total tax paid
  const totalTaxPaid = useMemo(() => {
    return taxRecords.reduce((sum, t) => sum + t.credit, 0);
  }, [taxRecords]);

  const totalTaxRefund = useMemo(() => {
    return taxRecords.reduce((sum, t) => sum + t.debit, 0);
  }, [taxRecords]);

  // Filtered records for table
  const displayedRecords = useMemo(() => {
    if (selectedCategory === 'all') return taxRecords;
    return taxRecords.filter(t => t.taxType === selectedCategory);
  }, [taxRecords, selectedCategory]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-blue-600" />
            <span>สรุปภาษี, ประกันสังคม และ กยศ. (Tax & Legal Compliance)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            รายงานการยื่นและนำส่งภาษีหัก ณ ที่จ่าย (ภ.ง.ด.1, 3, 53), ภาษีมูลค่าเพิ่ม (ภ.พ.30), ประกันสังคม และ กยศ.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200">
            <span className="text-[10px] text-emerald-600 block">ยอดชำระภาษีสะสม</span>
            <span className="font-bold text-sm">{formatCurrency(totalTaxPaid)}</span>
          </div>
          {totalTaxRefund > 0 && (
            <div className="bg-blue-50 text-blue-800 px-3 py-1.5 rounded-xl border border-blue-200">
              <span className="text-[10px] text-blue-600 block">รับเงินคืนภาษีจาก กทม.</span>
              <span className="font-bold text-sm">{formatCurrency(totalTaxRefund)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tax Category KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {taxGroupStats.slice(0, 4).map((tg, idx) => (
          <div
            key={idx}
            onClick={() => setSelectedCategory(selectedCategory === tg.taxType ? 'all' : tg.taxType)}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              selectedCategory === tg.taxType
                ? 'bg-blue-900 text-white border-blue-800 shadow-sm ring-2 ring-blue-500'
                : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                selectedCategory === tg.taxType ? 'bg-blue-800 text-blue-200' : 'bg-slate-100 text-slate-700'
              }`}>
                {tg.count} รายการ
              </span>
              <Receipt className={`w-4 h-4 ${selectedCategory === tg.taxType ? 'text-blue-300' : 'text-slate-400'}`} />
            </div>

            <h4 className={`text-xs font-bold mt-2 truncate ${selectedCategory === tg.taxType ? 'text-white' : 'text-slate-900'}`} title={tg.taxType}>
              {tg.taxType}
            </h4>

            <div className="mt-3 pt-2 border-t border-slate-200/20">
              <span className={`text-[10px] block ${selectedCategory === tg.taxType ? 'text-blue-300' : 'text-slate-400'}`}>
                ยอดนำส่งรวม
              </span>
              <span className={`text-base font-bold ${selectedCategory === tg.taxType ? 'text-emerald-300' : 'text-slate-900'}`}>
                {formatCurrency(tg.totalPaid)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Tax Schedule & Guidelines Banner */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <span className="font-bold block text-amber-950">กำหนดการยื่นภาษีและประกันสังคมรายเดือน (Tax Filing Deadlines)</span>
            <span className="text-amber-800 text-[11px]">
              • ภ.ง.ด.1, ภ.ง.ด.3, ภ.ง.ด.53, สปส., กยศ. ยื่นภายในวันที่ 7-15 ของเดือนถัดไป (e-Filing +8 วัน)
              <br />• ภ.พ.30 ยื่นภายในวันที่ 15-23 ของเดือนถัดไป
            </span>
          </div>
        </div>
      </div>

      {/* Tax Ledger Records Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              รายการนำส่งภาษีและประกันสังคม ({displayedRecords.length} รายการ)
            </h3>
            <p className="text-xs text-slate-500">
              {selectedCategory === 'all' ? 'แสดงทุกประเภทภาษี' : `แสดงเฉพาะ: ${selectedCategory}`}
            </p>
          </div>

          {selectedCategory !== 'all' && (
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
            >
              แสดงทั้งหมด
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-2.5 px-3 whitespace-nowrap">วันที่</th>
                <th className="py-2.5 px-3 whitespace-nowrap">เลขที่เอกสาร</th>
                <th className="py-2.5 px-3">ประเภทภาษี</th>
                <th className="py-2.5 px-3 min-w-[280px]">รายละเอียดรายการ</th>
                <th className="py-2.5 px-3 whitespace-nowrap">โครงการ / สาขา</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">ยอดนำส่ง (Cr.)</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">ยอดรับคืน (Dr.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {displayedRecords.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-900">{tx.date}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">
                    {tx.docNo ? (
                      <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px] font-semibold">{tx.docNo}</span>
                    ) : '-'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                      {tx.taxType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-800 leading-relaxed">
                    {tx.description}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[11px]">
                      {tx.project.split(' ')[0]}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold font-mono text-rose-600 whitespace-nowrap">
                    {tx.credit > 0 ? formatCurrency(tx.credit) : '-'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold font-mono text-emerald-600 whitespace-nowrap">
                    {tx.debit > 0 ? formatCurrency(tx.debit) : '-'}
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
