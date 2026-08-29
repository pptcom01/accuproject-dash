import { useState, useEffect, FormEvent } from 'react';
import { Transaction } from '../types';
import { X, Save, PlusCircle } from 'lucide-react';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
  editingTransaction?: Transaction | null;
  projectsList: string[];
  accountsList: string[];
  companiesList: string[];
}

export function NewTransactionModal({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
  projectsList,
  accountsList,
  companiesList
}: NewTransactionModalProps) {
  const [date, setDate] = useState('2026-08-29');
  const [docNo, setDocNo] = useState('');
  const [company, setCompany] = useState(companiesList[0] || 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด');
  const [account, setAccount] = useState(accountsList[0] || 'KTB BTC SA');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState(projectsList[0] || '(38)ทล.24 อ.ปราสาท-อ.สังขะ ตอน2 จ.สุรินทร์ (ปี2568)');
  const [category, setCategory] = useState('ค่าวัสดุก่อสร้าง');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setDate(editingTransaction.isoDate || '2026-08-29');
      setDocNo(editingTransaction.docNo || '');
      setCompany(editingTransaction.company || companiesList[0]);
      setAccount(editingTransaction.account || accountsList[0]);
      setDescription(editingTransaction.description || '');
      setProject(editingTransaction.project || projectsList[0]);
      setCategory(editingTransaction.category || 'ค่าวัสดุก่อสร้าง');
      if (editingTransaction.debit > 0) {
        setType('income');
        setAmount(editingTransaction.debit.toString());
      } else {
        setType('expense');
        setAmount(editingTransaction.credit.toString());
      }
      setRemarks(editingTransaction.remarks || '');
    } else {
      // Reset
      setDate(new Date().toISOString().split('T')[0]);
      setDocNo('');
      setDescription('');
      setAmount('');
      setRemarks('');
      setType('expense');
    }
  }, [editingTransaction, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount) || 0;
    if (numAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินที่มากกว่า 0');
      return;
    }

    // Format display Thai date
    const [y, m, d] = date.split('-');
    const thaiYear = parseInt(y, 10) + 543;
    const formattedThaiDate = `${d}/${m}/${thaiYear}`;

    const newTx: Omit<Transaction, 'id' | 'createdAt'> = {
      date: formattedThaiDate,
      isoDate: date,
      docNo: docNo.trim(),
      company,
      account,
      description: description.trim(),
      project,
      category: category.trim(),
      debit: type === 'income' ? numAmount : 0,
      credit: type === 'expense' ? numAmount : 0,
      remarks: remarks.trim()
    };

    onSave(newTx, editingTransaction?.id);
    onClose();
  };

  const categories = [
    'ค่าวัสดุก่อสร้าง',
    'ค่าคอนกรีตผสมเสร็จ & ท่อระบายน้ำ',
    'ค่าเหล็กเส้น & ไวร์เมช',
    'ค่าหินคลุก & ทรายถม',
    'ค่าผลงานผู้รับเหมาช่วง',
    'งานสะพาน & โครงสร้าง',
    'งานกำแพงกันดิน MSE Wall',
    'ค่าน้ำมันเชื้อเพลิงดีเซล & หล่อลื่น',
    'ค่าอะไหล่ & ซ่อมบำรุงเครื่องจักร',
    'เงินเดือน & สำรองค่าแรง',
    'ภาษีหัก ณ ที่จ่าย ภ.ง.ด. 1, 3, 53',
    'ภาษีมูลค่าเพิ่ม ภ.พ.30',
    'เงินสมทบประกันสังคม (สปส.)',
    'กองทุน กยศ.',
    'ค่าสาธารณูปโภค (ไฟฟ้า, ประปา, สื่อสาร)',
    'ค่าธรรมเนียมธนาคาร, L/G, ดอกเบี้ย',
    'รับค่างวดงานก่อสร้างทางหลวง',
    'รับเงินวางตั๋วสัญญาใช้เงิน (P/N)',
    'เงินให้กู้ยืม / คืนเงินยืมระหว่างกิจการ',
    'โอนระหว่างบัญชีธนาคาร',
    'ค่าใช้จ่ายทั่วไป / เงินสดย่อย'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-linear-to-r from-emerald-50 via-white to-blue-50 border-b border-emerald-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#009540] flex items-center justify-center font-bold">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {editingTransaction ? 'แก้ไขรายการบัญชี' : 'บันทึกรายการบัญชีใหม่ (New Ledger Entry)'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">บจก. บุรีรัมย์ธงชัยก่อสร้าง & JV</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* Income vs Expense Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2.5 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🔴 รายจ่าย (Expense / Cr.)
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2.5 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-[#009540] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🟢 รายรับ (Income / Dr.)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Date */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">วันที่ทำรายการ</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-medium"
              />
            </div>

            {/* Doc No */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">เลขที่เอกสาร / เลขที่เช็ค</label>
              <input
                type="text"
                value={docNo}
                onChange={(e) => setDocNo(e.target.value)}
                placeholder="เช่น PV68-08-012, 1024345"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Company */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">บริษัท / กิจการร่วมค้า</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              >
                {companiesList.map((c, i) => (
                  <option key={i} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Bank Account */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">บัญชีธนาคาร</label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              >
                {accountsList.map((a, i) => (
                  <option key={i} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">รายละเอียดรายการ</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="เช่น ซื้อปูนซีเมนต์ บมจ.ปูนซิเมนต์ไทย, ค่าจ้างผู้รับเหมาช่วงงานสะพาน..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Project */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">โครงการ / หน่วยงาน</label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              >
                {projectsList.map((p, i) => (
                  <option key={i} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">หมวดหมู่บัญชี / BOQ</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-medium"
              >
                {categories.map((c, i) => (
                  <option key={i} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              จำนวนเงิน (บาท) {type === 'expense' ? '(รายจ่าย/Cr.)' : '(รายรับ/Dr.)'}
            </label>
            <input
              type="number"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#005aa9] text-base font-black font-mono"
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">หมายเหตุเพิ่มเติม</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="เช่น หักภาษี ภงด.53 1%, เงินค้ำประกันผลงาน 5%..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#009540] hover:bg-[#007f36] text-white font-bold shadow-md shadow-emerald-700/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกข้อมูล</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
