import { Disbursement } from '../types';
import { X, Printer, ExternalLink, Building2, Calendar, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface DisbursementDetailModalProps {
  disbursement: Disbursement | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (disbursement: Disbursement) => void;
}

export function DisbursementDetailModal({
  disbursement,
  isOpen,
  onClose,
  onEdit
}: DisbursementDetailModalProps) {
  if (!isOpen || !disbursement) return null;

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: 'paid' | 'pending' | 'cancelled') => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-[#009540] border border-emerald-200 rounded-full font-bold text-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            จ่ายเงินเรียบร้อยแล้ว
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold text-xs">
            <Clock className="w-3.5 h-3.5" />
            รอการจ่ายเงิน / ตั้งเบิก
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-full font-bold text-xs">
            <AlertCircle className="w-3.5 h-3.5" />
            ยกเลิกรายการ
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header Actions (hidden in print) */}
        <div className="print:hidden bg-linear-to-r from-emerald-50 via-white to-blue-50 border-b border-emerald-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#009540] flex items-center justify-center font-black">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-900 font-mono">{disbursement.dbmNo}</h3>
                {getStatusBadge(disbursement.status)}
              </div>
              <p className="text-xs text-slate-500 font-medium">ใบตั้งเบิกค่าใช้จ่ายโครงการ • เลขที่อ้างอิง: {disbursement.refDocNo || '-'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>พิมพ์ใบสำคัญจ่าย</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(disbursement);
              }}
              className="px-3.5 py-2 bg-[#005aa9] hover:bg-[#004887] text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>แก้ไขข้อมูล</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Body / Printable Voucher */}
        <div id="printable-voucher" className="p-8 text-xs text-slate-800 space-y-6 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-4">
          
          {/* Printable Header */}
          <div className="border-b-2 border-emerald-600 pb-4 flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#009540] text-white font-black rounded text-[11px]">
                  {disbursement.company}
                </span>
                <h2 className="text-base font-black text-slate-900">
                  บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด (และบริษัทในเครือ)
                </h2>
              </div>
              <p className="text-[11px] text-slate-500">
                BURIRAM THONGCHAI CONSTRUCTION CO., LTD. • ระบบเอกสารใบขออนุมัติเบิกจ่าย / ใบสำคัญจ่าย
              </p>
            </div>
            <div className="text-right">
              <div className="inline-block bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block">เลขที่เอกสารตั้งเบิก</span>
                <span className="text-sm font-black text-slate-900 font-mono">{disbursement.dbmNo}</span>
              </div>
            </div>
          </div>

          {/* Key Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <span className="text-[10px] text-slate-500 font-bold block mb-0.5">เลขที่เอกสารอ้างอิง</span>
              <span className="font-mono font-bold text-slate-800">{disbursement.refDocNo || '-'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold block mb-0.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#009540]" />
                วันที่ลงข้อมูล
              </span>
              <span className="font-medium text-slate-800">{disbursement.entryDate || '-'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold block mb-0.5">วันครบกำหนดจ่าย</span>
              <span className="font-medium text-slate-800">{disbursement.dueDate || '-'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold block mb-0.5">ผู้บันทึกข้อมูล</span>
              <span className="font-medium text-slate-800 truncate block" title={disbursement.recordedBy}>
                {disbursement.recordedBy || '-'}
              </span>
            </div>
          </div>

          {/* Project and Payee Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 border border-slate-200 rounded-xl space-y-2 bg-white">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#005aa9] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                ข้อมูลโครงการและงาน
              </span>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-500">โครงการ: </span>
                  <span className="font-bold text-slate-900">{disbursement.project}</span>
                </div>
                <div>
                  <span className="text-slate-500">ประเภทรายจ่าย / BOQ: </span>
                  <span className="font-medium text-slate-800">{disbursement.expenseType || '-'}</span>
                </div>
                {disbursement.remarks && (
                  <div>
                    <span className="text-slate-500">หมายเหตุ: </span>
                    <span className="text-slate-700 italic">{disbursement.remarks}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border border-slate-200 rounded-xl space-y-2 bg-white">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#009540]">
                ข้อมูลผู้รับเงิน (Payee)
              </span>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-500">ชื่อผู้รับเงิน: </span>
                  <span className="font-bold text-slate-900">{disbursement.payeeName}</span>
                </div>
                <div>
                  <span className="text-slate-500">บัญชีธนาคาร: </span>
                  <span className="font-mono text-slate-800">{disbursement.payeeBankAccount || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">รูปแบบการชำระ: </span>
                  <span className="font-bold text-slate-800">{disbursement.paymentMethod || 'โอน'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-100 px-4 py-2.5 font-bold text-slate-700 flex justify-between">
              <span>รายการแจกแจงค่าใช้จ่าย / รายการหัก (Descriptions)</span>
              <span className="text-right">จำนวนเงิน (บาท)</span>
            </div>
            
            <div className="divide-y divide-slate-100">
              {disbursement.items && disbursement.items.length > 0 ? (
                disbursement.items.map((it, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex justify-between items-center hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-slate-400 font-mono">{idx + 1}.</span>
                      <span className={`${it.amount < 0 ? 'text-rose-600 font-medium' : 'text-slate-800'}`}>
                        {it.description}
                      </span>
                    </div>
                    <span className={`font-mono font-bold ${it.amount < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                      {it.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-3 text-slate-500 italic">
                  {disbursement.expenseType || 'ไม่ระบุรายการ'}
                </div>
              )}
            </div>

            {/* Total Footer */}
            <div className="bg-emerald-50/70 border-t border-emerald-200 px-4 py-3 flex justify-between items-center">
              <span className="font-bold text-slate-900 text-sm">ยอดเงินรวมสุทธิที่ขอเบิกจ่าย:</span>
              <span className="text-base font-mono font-black text-[#009540]">
                {disbursement.totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
              </span>
            </div>
          </div>

          {/* Payment & Audit Section */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-slate-900 uppercase">ข้อมูลการตัดจ่ายเงินจริง (Payment Record)</span>
              {disbursement.documentLink && (
                <a
                  href={disbursement.documentLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[#005aa9] hover:underline inline-flex items-center gap-1.5 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>เปิดดูสลิปโอนเงิน / เอกสารแนบ Google Drive</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">บัญชีธนาคารจ่าย:</span>
                <span className="font-mono font-bold text-slate-800">{disbursement.payerAccount || '-'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">เลขที่เช็ค/สลิป:</span>
                <span className="font-mono text-slate-800">{disbursement.chequeNo || '-'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">วันที่โอนจ่าย:</span>
                <span className="font-bold text-slate-800">{disbursement.paymentDate || '-'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">ยอดโอนจริง:</span>
                <span className="font-mono font-black text-[#005aa9]">
                  {disbursement.transferAmount ? `${disbursement.transferAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Signature Blocks for Print */}
          <div className="pt-6 grid grid-cols-4 gap-4 text-center border-t border-slate-200">
            <div className="space-y-6">
              <span className="text-[10px] text-slate-500 font-bold block">ผู้ขอเบิกจ่าย</span>
              <div className="border-b border-dashed border-slate-400 mx-4 pb-1">
                <span className="text-[11px] text-slate-700">{disbursement.recordedBy.split('/')[0]?.trim()}</span>
              </div>
              <span className="text-[10px] text-slate-400 block">วันที่ ...../...../..........</span>
            </div>

            <div className="space-y-6">
              <span className="text-[10px] text-slate-500 font-bold block">ผู้ตรวจสอบเอกสาร</span>
              <div className="border-b border-dashed border-slate-400 mx-4 pb-1">
                <span className="text-[11px] text-slate-700">&nbsp;</span>
              </div>
              <span className="text-[10px] text-slate-400 block">วันที่ ...../...../..........</span>
            </div>

            <div className="space-y-6">
              <span className="text-[10px] text-slate-500 font-bold block">ผู้อนุมัติจ่าย</span>
              <div className="border-b border-dashed border-slate-400 mx-4 pb-1">
                <span className="text-[11px] text-slate-700">&nbsp;</span>
              </div>
              <span className="text-[10px] text-slate-400 block">วันที่ ...../...../..........</span>
            </div>

            <div className="space-y-6">
              <span className="text-[10px] text-slate-500 font-bold block">ผู้จ่ายเงิน / บัญชีการเงิน</span>
              <div className="border-b border-dashed border-slate-400 mx-4 pb-1">
                <span className="text-[11px] text-slate-700">{disbursement.paymentDate ? 'จ่ายแล้ว' : ''}</span>
              </div>
              <span className="text-[10px] text-slate-400 block">วันที่ {disbursement.paymentDate || '...../...../..........'}</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
