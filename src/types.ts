export interface Transaction {
  id: string;
  company: string;
  date: string; // e.g. "12/11/2568"
  isoDate: string; // "2025-11-12"
  docNo: string;
  description: string;
  account: string;
  project: string;
  category: string;
  debit: number; // รายรับ (Dr.)
  credit: number; // รายจ่าย (Cr.)
  remarks: string;
  runningBalance?: number;
  tags?: string[];
  status?: 'cleared' | 'pending' | 'reconciled';
  createdAt?: string;
}

export interface TodoTask {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'urgent' | 'high' | 'medium' | 'low';
  category: 'tax' | 'payroll' | 'contractor' | 'banking' | 'retention' | 'billing' | 'general';
  completed: boolean;
  project?: string;
  company?: string;
  amount?: number;
  relatedDocNo?: string;
  createdAt: string;
  assignedTo?: string;
}

export interface ProjectStats {
  projectName: string;
  cleanName: string;
  code: string;
  totalIncome: number;
  totalExpense: number;
  netMargin: number;
  expenseByCategory: { category: string; amount: number; percentage: number }[];
  incomeByCategory: { category: string; amount: number }[];
  transactionCount: number;
  estimatedBudget?: number;
}

export interface AccountBalance {
  accountName: string;
  bankCode: string;
  accountNumber: string;
  company: string;
  type: string;
  totalIncome: number;
  totalExpense: number;
  calculatedBalance: number;
  latestBalance: number;
  isOverdraft?: boolean;
}

export interface MonthlyFinancialSummary {
  monthKey: string; // YYYY-MM
  displayMonth: string; // "พ.ย. 2568"
  income: number;
  expense: number;
  netCashFlow: number;
  interTransfer: number;
  runningBalance: number;
}

export interface DisbursementItem {
  description: string;
  amount: number;
}

export interface Disbursement {
  id: string;
  recordedBy: string; // ผู้บันทึก
  dbmNo: string; // เลขที่เอกสาร DBM
  refDocNo: string; // เลขที่เอกสารอ้างอิง (OE, PS, PV, AE, DP, BT)
  company: string; // BTC, BTCP, BTC-PC, TBTC
  entryDate: string; // วันที่ลงข้อมูล
  dueDate: string; // วันครบกำหนดจ่าย
  expenseType: string; // ประเภทงาน/รายจ่าย
  boqType?: string; // ประเภทงาน BOQ
  payeeName: string; // ชื่อผู้รับเงิน
  payeeBankAccount: string; // บัญชีธนาคารผู้รับ
  payeeBankName?: string; // ธนาคารปลายทาง
  payeeBankBranch?: string; // สาขาธนาคารปลายทาง
  project: string; // โครงการ
  paymentMethod: string; // รูปแบบการจ่าย (โอน, เงินสด, บริษัท, อื่นๆ)
  remarks: string; // หมายเหตุ
  items: DisbursementItem[]; // รายการ 1-10
  totalAmount: number; // ยอดเงินรวม
  payerAccount: string; // บัญชีธนาคารที่จ่าย (เลขที่บัญชี)
  chequeNo: string; // เลขที่เช็ค / เลขสลิป
  paymentDate: string; // วันที่จ่ายเงิน
  transferAmount: number; // ยอดเงินโอน
  fee: number; // ค่าธรรมเนียม
  documentLink?: string; // ลิงก์เอกสารการโอน (Google Drive)
  financeRecordedBy?: string; // ผู้บันทึกรายการฝ่ายการเงิน
  status: 'paid' | 'pending' | 'cancelled';
  isSyncedToLedger?: boolean;
}

export type ViewTab = 'dashboard' | 'disbursements' | 'transactions' | 'projects' | 'reports' | 'accounts' | 'tax_summary' | 'todoist';
