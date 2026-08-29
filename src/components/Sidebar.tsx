import { 
  LayoutDashboard, 
  ReceiptText, 
  FolderKanban, 
  WalletCards, 
  FileSpreadsheet, 
  CheckSquare, 
  PlusCircle, 
  Download, 
  Upload, 
  Sparkles,
  FileCheck2,
  X,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  Phone,
  HelpCircle
} from 'lucide-react';
import { ViewTab } from '../types';
import { BTCLogo } from './BTCLogo';

interface SidebarProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenNewTx: () => void;
  onOpenAI: () => void;
  onExportCSV: () => void;
  onImportCSVClick: () => void;
  totalTransactionsCount: number;
  pendingTasksCount: number;
  disbursementsCount?: number;
  pendingDisbursementsCount?: number;
  netBalance: number;
}

export function Sidebar({
  currentTab,
  onSelectTab,
  isOpenMobile,
  onCloseMobile,
  onOpenNewTx,
  onOpenAI,
  onExportCSV,
  onImportCSVClick,
  totalTransactionsCount,
  pendingTasksCount,
  disbursementsCount = 0,
  pendingDisbursementsCount = 0,
  netBalance
}: SidebarProps) {
  const menuItems: { 
    id: ViewTab; 
    label: string; 
    icon: any; 
    badge?: string; 
    badgeColor?: string; 
    description: string;
  }[] = [
    { 
      id: 'dashboard', 
      label: 'แดชบอร์ดภาพรวม', 
      icon: LayoutDashboard,
      description: 'สรุปการเงิน, KPIs & กราฟ'
    },
    { 
      id: 'disbursements', 
      label: 'ระบบจัดการใบตั้งเบิก', 
      icon: FileSpreadsheet, 
      badge: pendingDisbursementsCount > 0 ? `${pendingDisbursementsCount} รอจ่าย` : `${disbursementsCount}`,
      badgeColor: pendingDisbursementsCount > 0 
        ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' 
        : 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'เอกสาร DBM & สลิปโอนเงิน'
    },
    { 
      id: 'transactions', 
      label: 'สมุดรายรับ-รายจ่าย', 
      icon: ReceiptText, 
      badge: `${totalTransactionsCount}`,
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'รายการเดินบัญชีแยกตามบิล'
    },
    { 
      id: 'projects', 
      label: 'สรุปงบโครงการก่อสร้าง', 
      icon: FolderKanban,
      description: 'ต้นทุนสายทาง & แพล้นท์'
    },
    { 
      id: 'accounts', 
      label: 'บัญชีธนาคาร & เงินยืม', 
      icon: WalletCards,
      description: 'KTB, BBL & กู้ยืมกิจการร่วมค้า'
    },
    { 
      id: 'tax_summary', 
      label: 'สรุปภาษี & สปส.', 
      icon: FileCheck2,
      description: 'ภ.ง.ด. 1, 3, 53, ภ.พ.30, สปส.'
    },
    { 
      id: 'reports', 
      label: 'รายงานการเงิน & งบ P&L', 
      icon: FileSpreadsheet,
      description: 'งบกำไรขาดทุน & สรุปบัญชี'
    },
    { 
      id: 'todoist', 
      label: 'Todoist งานบัญชี', 
      icon: CheckSquare,
      badge: pendingTasksCount > 0 ? `${pendingTasksCount}` : undefined,
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300 font-bold',
      description: 'เช็คลิสต์ภาษี & กำหนดการ'
    },
  ];

  const handleSelect = (tab: ViewTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const formattedBalance = new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0
  }).format(netBalance);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container: Light Theme with BTC Green & Blue accents */}
      <aside 
        className={`
          fixed top-0 bottom-0 left-0 z-50 w-72 bg-white text-slate-800 flex flex-col border-r border-slate-200 shadow-xl lg:shadow-none transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpenMobile ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Sidebar Header / Brand with Mascot & Logo */}
        <div className="p-4 border-b border-slate-100 bg-linear-to-b from-emerald-50/70 to-white flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <BTCLogo size="md" showText={true} showPhone={true} />

            {/* Close button on mobile */}
            <button 
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100/80">
            <span className="font-semibold text-[#005aa9]">ระบบบัญชีและโครงการก่อสร้าง</span>
            <span className="text-[#009540] font-bold">ERP v2.5</span>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="p-3 border-b border-slate-100 space-y-2 bg-slate-50/50">
          <button
            onClick={() => {
              onOpenNewTx();
              onCloseMobile();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-[#009540] hover:bg-[#007f36] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 transition-all cursor-pointer hover:shadow-lg"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>+ บันทึกรายการบัญชีใหม่</span>
          </button>

          <button
            onClick={() => {
              onOpenAI();
              onCloseMobile();
            }}
            className="w-full py-2 px-3 rounded-xl bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 text-[#005aa9] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>AI ผู้ช่วยวิเคราะห์งบการเงิน</span>
          </button>
        </div>

        {/* Navigation Menu Links */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1.5">
          <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            เมนูหลัก (Navigation)
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`
                  w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer
                  ${isActive 
                    ? 'bg-[#005aa9] text-white shadow-md shadow-blue-800/20 ring-1 ring-[#005aa9]' 
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }
                `}
              >
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-[#009540]/10 group-hover:text-[#009540]'}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isActive 
                          ? 'bg-white/20 text-white border-white/30' 
                          : (item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200')
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className={`text-[10px] truncate font-normal ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                    {item.description}
                  </p>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />}
              </button>
            );
          })}

          {/* Tools & Utilities Section */}
          <div className="pt-3 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            เครื่องมือ & ข้อมูล
          </div>

          <div className="space-y-1">
            <button
              onClick={() => {
                onImportCSVClick();
                onCloseMobile();
              }}
              className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-emerald-50 hover:text-[#009540] transition-colors cursor-pointer"
            >
              <div className="p-1 rounded-md bg-emerald-100 text-[#009540]">
                <Upload className="w-3.5 h-3.5 shrink-0" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block font-semibold">นำเข้าไฟล์ CSV</span>
                <span className="text-[10px] text-slate-400 block truncate">Import ข้อมูลสมุดรายวัน</span>
              </div>
            </button>

            <button
              onClick={() => {
                onExportCSV();
                onCloseMobile();
              }}
              className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-blue-50 hover:text-[#005aa9] transition-colors cursor-pointer"
            >
              <div className="p-1 rounded-md bg-blue-100 text-[#005aa9]">
                <Download className="w-3.5 h-3.5 shrink-0" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block font-semibold">ส่งออก Excel / CSV</span>
                <span className="text-[10px] text-slate-400 block truncate">ดาวน์โหลดฐานข้อมูลบัญชี</span>
              </div>
            </button>
          </div>
        </div>

        {/* Sidebar Footer / Balance Card (Light Green & Blue Brand) */}
        <div className="p-3 border-t border-slate-200 bg-linear-to-b from-slate-50 to-emerald-50/40">
          <div className="p-3 rounded-xl bg-white border border-emerald-200 shadow-xs text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
              <span className="flex items-center gap-1 font-semibold text-[#009540]">
                <TrendingUp className="w-3.5 h-3.5 text-[#009540]" />
                ยอดคงเหลือสุทธิ
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                Online
              </span>
            </div>
            <p className="text-base font-extrabold text-[#005aa9] tracking-tight">
              {formattedBalance}
            </p>
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span className="flex items-center gap-1 text-[#009540]">
                <ShieldCheck className="w-3 h-3 text-[#009540]" />
                บจก.บุรีรัมย์ธงชัยก่อสร้าง
              </span>
              <span className="flex items-center gap-0.5 text-slate-400">
                <Phone className="w-2.5 h-2.5" />
                044-611835
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
