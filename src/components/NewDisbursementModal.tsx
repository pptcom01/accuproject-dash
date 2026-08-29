import { useState, useEffect, FormEvent } from 'react';
import { Disbursement, DisbursementItem } from '../types';
import { X, Save, Plus, Trash2, FileText, Calculator } from 'lucide-react';

interface NewDisbursementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (disbursement: Omit<Disbursement, 'id'>, existingId?: string) => void;
  editingDisbursement?: Disbursement | null;
  projectsList: string[];
  companiesList: string[];
  accountsList: string[];
}

export function NewDisbursementModal({
  isOpen,
  onClose,
  onSave,
  editingDisbursement,
  projectsList,
  companiesList,
  accountsList
}: NewDisbursementModalProps) {
  const [recordedBy, setRecordedBy] = useState('น.ส.ปวีณา ใยอุ่น');
  const [dbmNo, setDbmNo] = useState('');
  const [refDocNo, setRefDocNo] = useState('');
  const [company, setCompany] = useState(companiesList[0] || 'BTC');
  const [entryDate, setEntryDate] = useState('2569-08-29');
  const [dueDate, setDueDate] = useState('');
  const [expenseType, setExpenseType] = useState('จ่ายชำระ ค่าวัสดุก่อสร้าง');
  const [payeeName, setPayeeName] = useState('');
  const [payeeBankAccount, setPayeeBankAccount] = useState('');
  const [project, setProject] = useState(projectsList[0] || '(38) ทล.24 อ.ปราสาท-อ.สังขะ ตอน2 จ.สุรินทร์ (ปี2568)');
  const [paymentMethod, setPaymentMethod] = useState('โอน');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState<DisbursementItem[]>([
    { description: 'ค่าวัสดุก่อสร้าง', amount: 0 }
  ]);
  const [payerAccount, setPayerAccount] = useState(accountsList[0] || 'BBL #297-3-033893');
  const [chequeNo, setChequeNo] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [transferAmount, setTransferAmount] = useState<string>('');
  const [fee, setFee] = useState<string>('0');
  const [documentLink, setDocumentLink] = useState('');
  const [status, setStatus] = useState<'paid' | 'pending' | 'cancelled'>('pending');

  useEffect(() => {
    if (editingDisbursement) {
      setRecordedBy(editingDisbursement.recordedBy || 'น.ส.ปวีณา ใยอุ่น');
      setDbmNo(editingDisbursement.dbmNo || '');
      setRefDocNo(editingDisbursement.refDocNo || '');
      setCompany(editingDisbursement.company || 'BTC');
      setEntryDate(editingDisbursement.entryDate || '');
      setDueDate(editingDisbursement.dueDate || '');
      setExpenseType(editingDisbursement.expenseType || '');
      setPayeeName(editingDisbursement.payeeName || '');
      setPayeeBankAccount(editingDisbursement.payeeBankAccount || '');
      setProject(editingDisbursement.project || projectsList[0]);
      setPaymentMethod(editingDisbursement.paymentMethod || 'โอน');
      setRemarks(editingDisbursement.remarks || '');
      setItems(editingDisbursement.items && editingDisbursement.items.length > 0 
        ? editingDisbursement.items 
        : [{ description: editingDisbursement.expenseType || '', amount: editingDisbursement.totalAmount }]);
      setPayerAccount(editingDisbursement.payerAccount || accountsList[0]);
      setChequeNo(editingDisbursement.chequeNo || '');
      setPaymentDate(editingDisbursement.paymentDate || '');
      setTransferAmount(editingDisbursement.transferAmount ? editingDisbursement.transferAmount.toString() : '');
      setFee(editingDisbursement.fee ? editingDisbursement.fee.toString() : '0');
      setDocumentLink(editingDisbursement.documentLink || '');
      setStatus(editingDisbursement.status || 'pending');
    } else {
      // New record defaults
      const today = new Date();
      const thaiYear = today.getFullYear() + 543;
      const formattedDate = `${today.getDate()}/${today.getMonth() + 1}/${thaiYear}`;
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const generatedDbm = `DBM26${String(today.getMonth() + 1).padStart(2, '0')}${randomNum}`;

      setRecordedBy('น.ส.ปวีณา ใยอุ่น');
      setDbmNo(generatedDbm);
      setRefDocNo(`PS690${randomNum.toString().substring(0, 3)}`);
      setCompany('BTC');
      setEntryDate(formattedDate);
      setDueDate('');
      setExpenseType('จ่ายชำระ ค่าวัสดุก่อสร้าง');
      setPayeeName('');
      setPayeeBankAccount('');
      setProject('(38) ทล.24 อ.ปราสาท-อ.สังขะ ตอน2 จ.สุรินทร์ (ปี2568)');
      setPaymentMethod('โอน');
      setRemarks('');
      setItems([{ description: 'ค่าวัสดุก่อสร้าง', amount: 0 }]);
      setPayerAccount(accountsList[0] || 'BBL #297-3-033893');
      setChequeNo('');
      setPaymentDate('');
      setTransferAmount('');
      setFee('0');
      setDocumentLink('');
      setStatus('pending');
    }
  }, [editingDisbursement, isOpen]);

  if (!isOpen) return null;

  // Calculate sum of item amounts
  const calculatedTotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const handleAddItem = () => {
    if (items.length >= 10) {
      alert('สามารถเพิ่มรายการย่อยได้สูงสุด 10 รายการ');
      return;
    }
    setItems([...items, { description: '', amount: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) {
      alert('ต้องมีอย่างน้อย 1 รายการ');
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'description' | 'amount', value: string | number) => {
    const updated = [...items];
    if (field === 'amount') {
      updated[index].amount = typeof value === 'string' ? parseFloat(value) || 0 : value;
    } else {
      updated[index].description = String(value);
    }
    setItems(updated);
    if (!transferAmount || transferAmount === calculatedTotal.toString()) {
      setTransferAmount(calculatedTotal.toString());
    }
  };

  // Helper auto tax deduction buttons
  const applyTaxDeduction = (rate: number) => {
    const baseAmount = items[0]?.amount || 0;
    if (baseAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินในรายการแรกก่อนคำนวณภาษีหัก ณ ที่จ่าย');
      return;
    }
    const taxAmt = -(baseAmount * rate);
    const taxDesc = `หัก ภาษีหัก ณ ที่จ่าย (${rate * 100}%)`;
    setItems([...items, { description: taxDesc, amount: Number(taxAmt.toFixed(2)) }]);
  };

  const applyRetentionDeduction = (rate: number = 0.05) => {
    const baseAmount = items[0]?.amount || 0;
    if (baseAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินในรายการแรกก่อนคำนวณหักเงินประกันผลงาน');
      return;
    }
    const retAmt = -(baseAmount * rate);
    const retDesc = `หัก เงินประกันผลงาน (${rate * 100}%)`;
    setItems([...items, { description: retDesc, amount: Number(retAmt.toFixed(2)) }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!dbmNo.trim()) {
      alert('กรุณาระบุเลขที่เอกสาร DBM');
      return;
    }
    if (!payeeName.trim()) {
      alert('กรุณาระบุชื่อผู้รับเงิน / บริษัทคู่ค้า');
      return;
    }

    const finalTransfer = parseFloat(transferAmount) || calculatedTotal;
    const finalFee = parseFloat(fee) || 0;

    const data: Omit<Disbursement, 'id'> = {
      recordedBy: recordedBy.trim(),
      dbmNo: dbmNo.trim(),
      refDocNo: refDocNo.trim(),
      company,
      entryDate: entryDate.trim(),
      dueDate: dueDate.trim(),
      expenseType: expenseType.trim(),
      payeeName: payeeName.trim(),
      payeeBankAccount: payeeBankAccount.trim(),
      project,
      paymentMethod,
      remarks: remarks.trim(),
      items: items.filter(it => it.description.trim() !== '' || it.amount !== 0),
      totalAmount: calculatedTotal,
      payerAccount: payerAccount.trim(),
      chequeNo: chequeNo.trim(),
      paymentDate: paymentDate.trim(),
      transferAmount: finalTransfer,
      fee: finalFee,
      documentLink: documentLink.trim() || undefined,
      status: paymentDate && paymentDate !== '-' && finalTransfer > 0 ? 'paid' : status,
      isSyncedToLedger: status === 'paid' || (paymentDate !== '' && paymentDate !== '-')
    };

    onSave(data, editingDisbursement?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-50 via-white to-blue-50 border-b border-emerald-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#009540] flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {editingDisbursement ? 'แก้ไขใบตั้งเบิกเงิน (Edit Payment Voucher)' : 'สร้างใบตั้งเบิกเงินใหม่ (New Payment Voucher)'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">ระบบเอกสารตั้งเบิกจ่าย เชื่อมโยงบัญชีและโครงการก่อสร้าง</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Top meta */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">เลขที่เอกสาร DBM *</label>
              <input
                type="text"
                required
                value={dbmNo}
                onChange={(e) => setDbmNo(e.target.value)}
                placeholder="เช่น DBM26080001"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">เลขที่เอกสารอ้างอิง (Ref No.)</label>
              <input
                type="text"
                value={refDocNo}
                onChange={(e) => setRefDocNo(e.target.value)}
                placeholder="เช่น PS6900772, OE6900273, PV..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">บริษัท / หน่วยงาน</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-bold"
              >
                {companiesList.map((c, i) => (
                  <option key={i} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates & Recorder */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">ผู้บันทึกข้อมูล</label>
              <input
                type="text"
                value={recordedBy}
                onChange={(e) => setRecordedBy(e.target.value)}
                placeholder="เช่น น.ส.ปวีณา ใยอุ่น"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">วันที่ลงข้อมูล (วัน/เดือน/ปี)</label>
              <input
                type="text"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                placeholder="เช่น 29/08/2569"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">วันครบกำหนดจ่าย (Due Date)</label>
              <input
                type="text"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="เช่น 31/08/2569"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              />
            </div>
          </div>

          {/* Project & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">โครงการก่อสร้าง / หน่วยงาน *</label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-medium"
              >
                {projectsList.map((p, i) => (
                  <option key={i} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">ประเภทงาน / รายจ่าย (BOQ Code / หมวด)</label>
              <input
                type="text"
                value={expenseType}
                onChange={(e) => setExpenseType(e.target.value)}
                placeholder="เช่น 5.3 R.C. PIPE CULVERTS, ค่าวัสดุก่อสร้าง, เงินเดือน"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              />
            </div>
          </div>

          {/* Payee Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <label className="font-bold text-slate-700 block mb-1">ชื่อผู้รับเงิน / ซัพพลายเออร์ / ผู้รับเหมา *</label>
              <input
                type="text"
                required
                value={payeeName}
                onChange={(e) => setPayeeName(e.target.value)}
                placeholder="เช่น 101-01-014 บจก.ทวีกิจก่อสร้างสุรินทร์"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9] font-medium"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">บัญชีธนาคารผู้รับเงิน</label>
              <input
                type="text"
                value={payeeBankAccount}
                onChange={(e) => setPayeeBankAccount(e.target.value)}
                placeholder="เช่น กรุงเทพ เลขที่บัญชี : 301-3-023944 สาขา : สุรินทร์"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005aa9]"
              />
            </div>
          </div>

          {/* Items breakdown (Up to 10 items) */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-[#009540]" />
                <span>รายการแจกแจงค่าใช้จ่าย & รายการหัก (Itemized Breakdown 1-10)</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyTaxDeduction(0.01)}
                  className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-bold hover:bg-amber-100 cursor-pointer"
                >
                  + หัก 1% (ขนส่ง)
                </button>
                <button
                  type="button"
                  onClick={() => applyTaxDeduction(0.03)}
                  className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-bold hover:bg-rose-100 cursor-pointer"
                >
                  + หัก 3% (บริการ/รับเหมา)
                </button>
                <button
                  type="button"
                  onClick={() => applyRetentionDeduction(0.05)}
                  className="px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold hover:bg-blue-100 cursor-pointer"
                >
                  + หักค้ำประกัน 5%
                </button>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="px-2.5 py-1 bg-[#009540] text-white rounded-lg text-[10px] font-bold hover:bg-[#007f36] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>เพิ่มแถว</span>
                </button>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {items.map((item, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50/60 flex items-center gap-2">
                  <span className="w-5 text-center font-bold text-slate-400 shrink-0">{idx + 1}.</span>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    placeholder="รายละเอียดรายการ เช่น ค่าท่อ คสล., หัก ณ ที่จ่าย 3%..."
                    className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    step="any"
                    value={item.amount || ''}
                    onChange={(e) => handleItemChange(idx, 'amount', e.target.value)}
                    placeholder="0.00"
                    className="w-32 sm:w-40 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-right"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-100 rounded-xl font-bold">
              <span className="text-slate-700">ยอดเงินรวมสุทธิ (Total Calculated):</span>
              <span className="text-base font-mono font-black text-[#005aa9]">
                {calculatedTotal.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
              </span>
            </div>
          </div>

          {/* Payment & Banking info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">รูปแบบการจ่าย</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              >
                <option value="โอน">โอนเงิน (Transfer)</option>
                <option value="เงินสด">เงินสด (Cash)</option>
                <option value="บริษัท">เช็คบริษัท (Cheque)</option>
                <option value="อื่นๆ">อื่นๆ (Other)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">บัญชีธนาคารผู้สั่งจ่าย</label>
              <input
                type="text"
                value={payerAccount}
                onChange={(e) => setPayerAccount(e.target.value)}
                placeholder="เช่น 3389-3/01620875, BBL #297-4-575777"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">เลขที่เช็ค / เลขสลิป</label>
              <input
                type="text"
                value={chequeNo}
                onChange={(e) => setChequeNo(e.target.value)}
                placeholder="เช่น 01620875-1"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          {/* Transfer & Document Link */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">วันที่จ่ายเงินจริง</label>
              <input
                type="text"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                placeholder="เช่น 13/02/2569"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">ยอดเงินโอนจริง (บาท)</label>
              <input
                type="number"
                step="any"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder={calculatedTotal.toString()}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">ค่าธรรมเนียมโอน (บาท)</label>
              <input
                type="number"
                step="any"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          {/* Drive link & remarks */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">ลิงก์เอกสารการโอนเงิน (Google Drive URL)</label>
            <input
              type="url"
              value={documentLink}
              onChange={(e) => setDocumentLink(e.target.value)}
              placeholder="https://drive.google.com/file/d/.../view?usp=drive_link"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">หมายเหตุเพิ่มเติม</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="เช่น งานต่อคอบ่อพัก ช่วงที่ 1, ค่าใช้จ่ายหน้างาน, เอกสารแนบพร้อมเบิก..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-600">สถานะ:</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="px-2.5 py-1.5 bg-slate-100 rounded-lg border border-slate-200 font-bold text-xs"
              >
                <option value="pending">🟡 รอจ่ายเงิน (Pending)</option>
                <option value="paid">🟢 จ่ายเงินแล้ว (Paid)</option>
                <option value="cancelled">⚪ ยกเลิก (Cancelled)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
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
                <span>บันทึกใบตั้งเบิก</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
