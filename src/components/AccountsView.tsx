import { useMemo, useState } from 'react';
import { Transaction } from '../types';
import { formatCurrency, computeAccountBalances } from '../utils/accounting';
import { 
  Landmark, 
  Wallet, 
  ArrowLeftRight, 
  CreditCard, 
  ShieldAlert, 
  ShieldCheck, 
  PieChart as PieIcon,
  PiggyBank,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface AccountsViewProps {
  transactions: Transaction[];
}

export function AccountsView({ transactions }: AccountsViewProps) {
  const accountBalances = useMemo(() => computeAccountBalances(transactions), [transactions]);
  const [selectedAccount, setSelectedAccount] = useState<string>('all');

  // Intercompany loan analysis
  const intercompanyLoans = useMemo(() => {
    const loans: {
      date: string;
      docNo: string;
      from: string;
      to: string;
      amount: number;
      type: 'borrow' | 'repay';
      description: string;
      status: string;
    }[] = [];

    transactions.forEach(t => {
      const desc = t.description.toLowerCase();
      const isBorrow = desc.includes('ให้กู้ยืม') || desc.includes('เงินให้ยืม') || desc.includes('รับเงินยืม') || desc.includes('รับเงินกู้ยืม');
      const isRepay = desc.includes('คืนเงินยืม') || desc.includes('คืนเงินให้กู้ยืม') || desc.includes('รับเงินคืนกู้ยืม');

      if (isBorrow) {
        loans.push({
          date: t.date,
          docNo: t.docNo,
          from: t.credit > 0 ? t.company : 'กิจการร่วมค้า/ธนาคาร',
          to: t.debit > 0 ? t.company : 'บจก.บุรีรัมย์ธงชัยก่อสร้าง',
          amount: Math.max(t.debit, t.credit),
          type: 'borrow',
          description: t.description,
          status: 'เงินยืมหมุนเวียน'
        });
      } else if (isRepay) {
        loans.push({
          date: t.date,
          docNo: t.docNo,
          from: t.credit > 0 ? t.company : 'บจก.บุรีรัมย์ธงชัยก่อสร้าง',
          to: t.debit > 0 ? t.company : 'กิจการร่วมค้า',
          amount: Math.max(t.debit, t.credit),
          type: 'repay',
          description: t.description,
          status: 'ชำระคืนเงินยืม'
        });
      }
    });

    return loans;
  }, [transactions]);

  // Intercompany Net Outstanding
  const loanStats = useMemo(() => {
    let totalBorrowed = 0;
    let totalRepaid = 0;
    intercompanyLoans.forEach(l => {
      if (l.type === 'borrow') totalBorrowed += l.amount;
      if (l.type === 'repay') totalRepaid += l.amount;
    });
    return {
      totalBorrowed,
      totalRepaid,
      outstanding: totalBorrowed - totalRepaid
    };
  }, [intercompanyLoans]);

  // Bank Transfer Movements
  const transfers = useMemo(() => {
    return transactions.filter(t => 
      t.category.includes('โอนระหว่างบัญชี') || 
      t.description.includes('โอนระหว่างบัญชี') || 
      t.description.includes('โอนเงินระหว่างบัญชี') ||
      t.description.includes('โอนมาจาก') ||
      t.description.includes('รับจาก KTB') ||
      t.description.includes('รับจาก BBL')
    );
  }, [transactions]);

  // Total liquidity
  const totalBalance = accountBalances.reduce((sum, a) => sum + a.calculatedBalance, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-6 h-6 text-blue-600" />
            <span>บัญชีธนาคาร, กองทุน & เงินยืมระหว่างกิจการ (Bank & Cash Management)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ติดตามสถานะกระแสเงินสดทุกบัญชี, กองทุน KTSV, วงเงินเบิกเกินบัญชี (OD) และเงินยืมเครือข่ายกิจการร่วมค้า
          </p>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accountBalances.map((acc, idx) => {
          const isOverdraft = acc.calculatedBalance < 0;
          return (
            <div 
              key={idx}
              className={`p-5 rounded-2xl border transition-all ${
                isOverdraft 
                  ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300' 
                  : 'bg-white border-slate-200 hover:border-blue-300 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white shadow-xs ${
                    acc.bankCode.includes('KTB') ? 'bg-blue-600' : 'bg-indigo-900'
                  }`}>
                    {acc.bankCode.includes('KTB') ? 'KTB' : 'BBL'}
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                      {acc.type}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 truncate max-w-[180px]" title={acc.accountName}>
                      {acc.accountName.split(' ')[0]} {acc.accountName.split(' ')[1] || ''}
                    </h4>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  isOverdraft ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {isOverdraft ? 'วงเงิน OD' : 'ปกติ'}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <span className="text-[10px] text-slate-400 block">ยอดเงินคงเหลือสุทธิ (Net Balance)</span>
                <div className={`text-xl font-bold tracking-tight mt-0.5 ${
                  isOverdraft ? 'text-amber-700' : 'text-slate-900'
                }`}>
                  {formatCurrency(acc.calculatedBalance)}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate" title={acc.company}>
                  🏢 {acc.company}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 bg-slate-50/70 p-2 rounded-lg">
                <div>
                  <span className="text-[10px] text-slate-400 block">เงินเข้ารวม</span>
                  <span className="font-semibold text-emerald-600">{formatCurrency(acc.totalIncome)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">เงินออกรวม</span>
                  <span className="font-semibold text-rose-600">{formatCurrency(acc.totalExpense)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Intercompany Loans Matrix */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>การบริหารเงินกู้ยืมและเงินหมุนเวียนในเครือ (Inter-company Loans)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              บันทึกรายการกู้ยืมและชำระคืนเงินระหว่าง บจก.บุรีรัมย์ธงชัยก่อสร้าง และ กิจการร่วมค้า BTCP / BTC-PC
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-slate-100 px-3 py-1.5 rounded-lg">
              <span className="text-slate-500 block text-[10px]">ยอดกู้ยืมรวม</span>
              <span className="font-bold text-slate-800">{formatCurrency(loanStats.totalBorrowed)}</span>
            </div>
            <div className="bg-slate-100 px-3 py-1.5 rounded-lg">
              <span className="text-slate-500 block text-[10px]">คืนแล้วรวม</span>
              <span className="font-bold text-emerald-600">{formatCurrency(loanStats.totalRepaid)}</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-2.5 px-3">วันที่</th>
                <th className="py-2.5 px-3">เลขที่เอกสาร</th>
                <th className="py-2.5 px-3">ประเภท</th>
                <th className="py-2.5 px-3">รายละเอียดการกู้ยืม / คืนเงิน</th>
                <th className="py-2.5 px-3 text-right">จำนวนเงิน</th>
                <th className="py-2.5 px-3 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {intercompanyLoans.map((loan, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-900">{loan.date}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">{loan.docNo || '-'}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      loan.type === 'borrow' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {loan.type === 'borrow' ? '📥 เงินกู้ยืมเข้า' : '📤 คืนเงินกู้ยืม'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 max-w-md font-medium text-slate-800">
                    {loan.description}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold font-mono text-slate-900">
                    {formatCurrency(loan.amount)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      <span>{loan.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inter-Account Transfers Ledger */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-blue-600" />
            <span>ประวัติการโอนเงินระหว่างบัญชีธนาคาร (Bank Transfer History)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            รายการโยกย้ายเงินระหว่าง KTB BTC, BBL BTC, กองทุน KTSV และ บัญชีกิจการร่วมค้า
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-2.5 px-3">วันที่</th>
                <th className="py-2.5 px-3">เลขที่เอกสาร</th>
                <th className="py-2.5 px-3">บัญชีต้นทาง/ปลายทาง</th>
                <th className="py-2.5 px-3">รายละเอียดการโอน</th>
                <th className="py-2.5 px-3 text-right">จำนวนเงินโอน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {transfers.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-900">{tx.date}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">{tx.docNo || '-'}</td>
                  <td className="py-2.5 px-3 max-w-xs truncate font-medium text-slate-800">{tx.account}</td>
                  <td className="py-2.5 px-3 max-w-sm text-slate-700">{tx.description}</td>
                  <td className="py-2.5 px-3 text-right font-bold font-mono text-blue-700 whitespace-nowrap">
                    {formatCurrency(Math.max(tx.debit, tx.credit))}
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
