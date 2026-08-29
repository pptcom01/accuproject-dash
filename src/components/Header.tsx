import { 
  Menu, 
  Search, 
  Sparkles, 
  PlusCircle, 
  Download, 
  Upload, 
  Calendar
} from 'lucide-react';
import { ViewTab } from '../types';

interface HeaderProps {
  currentTab: ViewTab;
  onOpenMobileMenu: () => void;
  onOpenNewTx: () => void;
  onOpenAI: () => void;
  onExportCSV: () => void;
  onImportCSVClick: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalTransactionsCount: number;
}

const TAB_TITLES: Record<ViewTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'แดชบอร์ดภาพรวมการเงิน & KPIs',
    subtitle: 'กระแสเงินสด, สัดส่วนต้นทุน, และผลการดำเนินงานโครงการ'
  },
  disbursements: {
    title: 'ระบบจัดการใบตั้งเบิก (Disbursements & PV)',
    subtitle: 'เอกสารตั้งเบิกโครงการ, รายการหักภาษี/ค้ำประกัน, และเชื่อมโยงสมุดบัญชี'
  },
  transactions: {
    title: 'สมุดบัญชีรายรับ-รายจ่าย (Ledger)',
    subtitle: 'บันทึกรายการเดินบัญชี, ใบเสร็จ, ทะเบียนเช็ค และค่างวด'
  },
  projects: {
    title: 'สรุปต้นทุน & งบประมาณโครงการก่อสร้าง',
    subtitle: 'สายทาง ทล.24, แพล้นท์ผสมยาง, อู่ซ่อม และสำนักงานใหญ่'
  },
  accounts: {
    title: 'บัญชีธนาคาร & เงินยืมระหว่างกิจการ',
    subtitle: 'สถานะเงินฝาก KTB, BBL และการหมุนเวียนเงินระหว่าง บจก./JV'
  },
  tax_summary: {
    title: 'สรุปภาษี & เงินสมทบประกันสังคม',
    subtitle: 'ภ.ง.ด. 1, 3, 53, ภ.พ.30, กยศ. และกำหนดการยื่นแบบ'
  },
  reports: {
    title: 'รายงานการเงิน & งบกำไรขาดทุน (P&L)',
    subtitle: 'งบกำไรขาดทุนจากการดำเนินงาน และรายงานสรุปต้นทุนมาตรฐาน'
  },
  todoist: {
    title: 'Todoist รายการงานบัญชี & ปฏิทินภาษี',
    subtitle: 'เช็คลิสต์ตรวจบิล, เตรียมเอกสารยื่นภาษี และงานเร่งด่วน'
  }
};

export function Header({
  currentTab,
  onOpenMobileMenu,
  onOpenNewTx,
  onOpenAI,
  onExportCSV,
  onImportCSVClick,
  searchQuery,
  onSearchChange,
  totalTransactionsCount
}: HeaderProps) {
  const currentInfo = TAB_TITLES[currentTab] || {
    title: 'ระบบจัดการบัญชีและงบโครงการ',
    subtitle: 'บจก. บุรีรัมย์ธงชัยก่อสร้าง & Joint Ventures'
  };

  const currentDate = new Date().toLocaleDateString('th-TH', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-3">
          
          {/* Left: Mobile Menu Toggle & Page Heading */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shrink-0"
              aria-label="เปิดเมนู"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {currentInfo.title}
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#009540] border border-emerald-200">
                  BTC & JV
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate hidden md:block">
                {currentInfo.subtitle}
              </p>
            </div>
          </div>

          {/* Right: Search, Actions, Date & User Tools */}
          <div className="flex items-center gap-2 shrink-0">
            
            {/* Search Input */}
            <div className="relative hidden md:block w-48 xl:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ค้นหาบิล, โครงการ, บัญชี..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#005aa9] focus:bg-white transition-all placeholder:text-slate-400"
              />
            </div>

            {/* AI Assistant Button */}
            <button
              type="button"
              onClick={onOpenAI}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#005aa9] hover:bg-[#004a8c] text-white shadow-sm shadow-blue-800/20 transition-all cursor-pointer"
              title="AI ผู้ช่วยวิเคราะห์งบการเงิน"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span className="hidden sm:inline">AI วิเคราะห์</span>
            </button>

            {/* Quick Export/Import on header */}
            <div className="hidden xl:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onImportCSVClick}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-[#009540] transition-colors cursor-pointer border border-slate-200"
                title="นำเข้าไฟล์ CSV"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>นำเข้า CSV</span>
              </button>

              <button
                type="button"
                onClick={onExportCSV}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-[#005aa9] transition-colors cursor-pointer border border-slate-200"
                title="ส่งออก CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span>ส่งออก</span>
              </button>
            </div>

            {/* Add New Transaction Button */}
            <button
              type="button"
              onClick={onOpenNewTx}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#009540] hover:bg-[#007f36] text-white shadow-sm shadow-emerald-700/20 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">+ บันทึกรายการ</span>
              <span className="sm:hidden">+ บันทึก</span>
            </button>

            {/* Date Pill */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentDate}</span>
            </div>
          </div>
        </div>

        {/* Mobile Search row */}
        <div className="md:hidden pt-2">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาบิล, โครงการ, เลขเช็ค, ซัพพลายเออร์..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#005aa9] focus:bg-white"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
