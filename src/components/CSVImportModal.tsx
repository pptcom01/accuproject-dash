import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { parseLedgerCSV } from '../utils/csvParser';
import { Transaction } from '../types';

interface CSVImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (importedTransactions: Transaction[], mode: 'append' | 'replace') => void;
}

export function CSVImportModal({
  isOpen,
  onClose,
  onImportSuccess
}: CSVImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [csvText, setCsvText] = useState('');
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content);
      try {
        const parsed = parseLedgerCSV(content);
        setPreviewCount(parsed.length);
      } catch (err: any) {
        setErrorMsg('ไม่สามารถอ่านรูปแบบไฟล์ CSV ได้ กรุณาตรวจสอบหัวตาราง');
        setPreviewCount(null);
      }
    };
    reader.readAsText(selected, 'UTF-8');
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    setFile(dropped);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content);
      try {
        const parsed = parseLedgerCSV(content);
        setPreviewCount(parsed.length);
      } catch (err: any) {
        setErrorMsg('ไม่สามารถอ่านรูปแบบไฟล์ CSV ได้ กรุณาตรวจสอบหัวตาราง');
        setPreviewCount(null);
      }
    };
    reader.readAsText(dropped, 'UTF-8');
  };

  const handleImport = () => {
    if (!csvText) {
      setErrorMsg('กรุณาเลือกไฟล์ CSV ก่อน');
      return;
    }
    try {
      const parsed = parseLedgerCSV(csvText);
      if (parsed.length === 0) {
        setErrorMsg('ไม่พบข้อมูลรายการในไฟล์ CSV');
        return;
      }
      onImportSuccess(parsed, mode);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการประมวลผลไฟล์ CSV');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Header (Light Theme BTC) */}
        <div className="bg-linear-to-r from-emerald-50 via-white to-blue-50 border-b border-emerald-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#009540] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">นำเข้าข้อมูลสมุดบัญชี (Import CSV)</h3>
              <p className="text-[11px] text-slate-500 font-medium">บจก. บุรีรัมย์ธงชัยก่อสร้าง</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Drag & Drop Box */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#009540] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-emerald-50/40"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv,.txt"
              className="hidden"
            />
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="font-bold text-slate-800">
              {file ? file.name : 'คลิกเพื่อเลือกไฟล์ CSV หรือลากไฟล์มาวางที่นี่'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              รองรับไฟล์สมุดรายวัน, รายรับ-รายจ่าย, ทะเบียนเช็คจ่าย (UTF-8 CSV)
            </p>
          </div>

          {previewCount !== null && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-[#009540] font-bold">
              <CheckCircle2 className="w-4 h-4 text-[#009540] shrink-0" />
              <span>ตรวจพบรายการบัญชีที่พร้อมนำเข้าจำนวน {previewCount} รายการ</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-800 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Import Mode */}
          <div className="space-y-1.5 pt-2">
            <span className="font-bold text-slate-700 block">รูปแบบการนำเข้า:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('append')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  mode === 'append'
                    ? 'border-[#009540] bg-emerald-50 text-emerald-950 font-bold ring-1 ring-[#009540]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="block font-bold">➕ เพิ่มต่อท้าย (Append)</span>
                <span className="text-[10px] text-slate-500 font-normal">เพิ่มข้อมูลใหม่ต่อท้ายรายการเดิม</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('replace')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  mode === 'replace'
                    ? 'border-red-600 bg-red-50 text-red-950 font-bold ring-1 ring-red-500'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="block font-bold">🔄 แทนที่ทั้งหมด (Replace)</span>
                <span className="text-[10px] text-slate-500 font-normal">ล้างข้อมูลเดิมและแทนที่ด้วยไฟล์ใหม่</span>
              </button>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={!csvText || previewCount === null}
              className="px-5 py-2.5 rounded-xl bg-[#009540] hover:bg-[#007f36] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold shadow-md shadow-emerald-700/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>เริ่มการนำเข้าข้อมูล</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
