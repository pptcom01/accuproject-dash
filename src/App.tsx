import { useState, useEffect, useMemo, useRef } from 'react';
import { Transaction, TodoTask, ViewTab, Disbursement } from './types';
import { initialTransactions, initialTodoTasks } from './data/sampleDataset';
import { INITIAL_DISBURSEMENTS } from './utils/disbursementData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { DisbursementsView } from './components/DisbursementsView';
import { TransactionsView } from './components/TransactionsView';
import { ProjectsView } from './components/ProjectsView';
import { AccountsView } from './components/AccountsView';
import { TaxSummaryView } from './components/TaxSummaryView';
import { ReportsView } from './components/ReportsView';
import { TodoistView } from './components/TodoistView';
import { NewTransactionModal } from './components/NewTransactionModal';
import { NewDisbursementModal } from './components/NewDisbursementModal';
import { DisbursementDetailModal } from './components/DisbursementDetailModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { CSVImportModal } from './components/CSVImportModal';
import { exportTransactionsToCSV, calculateFinancialSummary } from './utils/accounting';

const STORAGE_KEY_TX = 'btc_accounting_transactions_v2';
const STORAGE_KEY_TODO = 'btc_accounting_todo_v2';
const STORAGE_KEY_DBM = 'btc_disbursements_v2';

export default function App() {
  // Load transactions from localStorage or default
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TX);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load transactions from storage', e);
    }
    return initialTransactions;
  });

  // Load disbursements from localStorage or default CSV seed
  const [disbursements, setDisbursements] = useState<Disbursement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DBM);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load disbursements from storage', e);
    }
    return INITIAL_DISBURSEMENTS;
  });

  // Load Todoist tasks from localStorage or default
  const [todoTasks, setTodoTasks] = useState<TodoTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TODO);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load tasks from storage', e);
    }
    return initialTodoTasks;
  });

  // Navigation and UI state
  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');
  
  // Modals
  const [isNewTxModalOpen, setIsNewTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Disbursement Modals
  const [isNewDisbursementModalOpen, setIsNewDisbursementModalOpen] = useState(false);
  const [editingDisbursement, setEditingDisbursement] = useState<Disbursement | null>(null);
  const [selectedDisbursement, setSelectedDisbursement] = useState<Disbursement | null>(null);
  const [isDisbursementDetailOpen, setIsDisbursementDetailOpen] = useState(false);

  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<any>(null);

  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Save to localStorage when changed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save transactions to localStorage', e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DBM, JSON.stringify(disbursements));
    } catch (e) {
      console.error('Failed to save disbursements to localStorage', e);
    }
  }, [disbursements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TODO, JSON.stringify(todoTasks));
    } catch (e) {
      console.error('Failed to save tasks to localStorage', e);
    }
  }, [todoTasks]);

  // Compute pending counts
  const pendingTasksCount = useMemo(() => {
    return todoTasks.filter(t => !t.completed).length;
  }, [todoTasks]);

  const pendingDisbursementsCount = useMemo(() => {
    return disbursements.filter(d => d.status === 'pending').length;
  }, [disbursements]);

  // Compute net balance
  const financialSummary = useMemo(() => {
    return calculateFinancialSummary(transactions);
  }, [transactions]);

  // Extract lists for dropdown selectors
  const projectsList = useMemo(() => {
    const pSet = new Set<string>();
    transactions.forEach(t => { if (t.project) pSet.add(t.project); });
    return Array.from(pSet).sort();
  }, [transactions]);

  const accountsList = useMemo(() => {
    const aSet = new Set<string>();
    transactions.forEach(t => { if (t.account) aSet.add(t.account); });
    return Array.from(aSet).sort();
  }, [transactions]);

  const companiesList = useMemo(() => {
    const cSet = new Set<string>();
    transactions.forEach(t => { if (t.company) cSet.add(t.company); });
    return Array.from(cSet);
  }, [transactions]);

  // Disbursement Handlers
  const handleSaveDisbursement = (data: Omit<Disbursement, 'id'>, existingId?: string) => {
    if (existingId) {
      setDisbursements(prev => prev.map(item => {
        if (item.id === existingId) {
          return {
            ...item,
            ...data
          };
        }
        return item;
      }));
      showToast('แก้ไขใบตั้งเบิกเรียบร้อยแล้ว');
    } else {
      const newDbm: Disbursement = {
        ...data,
        id: `dbm_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
      };
      setDisbursements(prev => [newDbm, ...prev]);
      showToast('สร้างใบตั้งเบิกใหม่สำเร็จ');
    }
    setEditingDisbursement(null);
  };

  const handleDeleteDisbursement = (id: string) => {
    setDisbursements(prev => prev.filter(d => d.id !== id));
    showToast('ลบใบตั้งเบิกเรียบร้อยแล้ว');
  };

  const handleTogglePaidDisbursement = (id: string) => {
    setDisbursements(prev => prev.map(d => {
      if (d.id === id) {
        const nextStatus = d.status === 'paid' ? 'pending' : 'paid';
        const today = new Date();
        const thaiDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear() + 543}`;
        return {
          ...d,
          status: nextStatus,
          paymentDate: nextStatus === 'paid' ? (d.paymentDate || thaiDate) : '-',
          transferAmount: nextStatus === 'paid' ? (d.transferAmount || d.totalAmount) : undefined
        };
      }
      return d;
    }));
    showToast('อัปเดตสถานะการจ่ายเงินแล้ว');
  };

  // Sync paid disbursements into transaction ledger
  const handleSyncDisbursementsToLedger = (paidList: Disbursement[]) => {
    let syncedCount = 0;
    const newTxs: Transaction[] = [];

    paidList.forEach(dbm => {
      // Check if already in ledger by matching docNo or description
      const alreadyInLedger = transactions.some(t => 
        (t.docNo && (t.docNo === dbm.dbmNo || t.docNo === dbm.refDocNo)) ||
        (t.description && t.description.includes(dbm.dbmNo))
      );

      if (!alreadyInLedger && dbm.totalAmount > 0) {
        syncedCount++;
        newTxs.push({
          id: `tx_dbm_${dbm.id}`,
          company: dbm.company || 'BTC',
          date: dbm.paymentDate || dbm.entryDate || '15/01/2568',
          isoDate: '2025-01-15',
          docNo: dbm.dbmNo,
          description: `[${dbm.dbmNo}] ${dbm.expenseType} - ${dbm.payeeName}`,
          category: 'วัสดุและอุปกรณ์ก่อสร้าง',
          account: dbm.payerAccount || 'BBL #297-3-033893',
          project: dbm.project,
          debit: 0,
          credit: dbm.transferAmount || dbm.totalAmount,
          remarks: `อ้างอิง ${dbm.refDocNo || '-'} | ผู้รับเงิน: ${dbm.payeeName} ${dbm.documentLink ? `| แนบ: ${dbm.documentLink}` : ''}`,
          status: 'cleared',
          createdAt: new Date().toISOString()
        });
      }
    });

    if (syncedCount > 0) {
      setTransactions(prev => [...newTxs, ...prev]);
      showToast(`เชื่อมโยงใบตั้งเบิก ${syncedCount} รายการ เข้าสู่สมุดบัญชีรายรับ-รายจ่ายเรียบร้อย!`);
    } else {
      showToast('รายการที่เลือกได้รับการเชื่อมโยงลงสมุดบัญชีครบถ้วนแล้ว');
    }
  };

  // Handler: Add or Update Transaction
  const handleSaveTransaction = (txData: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId) {
      setTransactions(prev => prev.map(item => {
        if (item.id === existingId) {
          return {
            ...item,
            ...txData
          };
        }
        return item;
      }));
      showToast('แก้ไขรายการบัญชีเรียบร้อยแล้ว');
    } else {
      const newEntry: Transaction = {
        ...txData,
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        createdAt: new Date().toISOString()
      };
      setTransactions(prev => [newEntry, ...prev]);
      showToast('บันทึกรายการบัญชีใหม่สำเร็จ');
    }
    setEditingTransaction(null);
  };

  // Handler: Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('คุณต้องการลบรายการบัญชีนี้ใช่หรือไม่?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('ลบรายการบัญชีแล้ว');
    }
  };

  // Handler: Export CSV
  const handleExportCSV = () => {
    exportTransactionsToCSV(transactions, `BTC_Ledger_Export_${new Date().toISOString().split('T')[0]}.csv`);
    showToast('ดาวน์โหลดไฟล์ CSV เรียบร้อยแล้ว');
  };

  // Handler: Import CSV
  const handleImportCSVSuccess = (imported: Transaction[], mode: 'append' | 'replace') => {
    if (mode === 'replace') {
      setTransactions(imported);
      showToast(`นำเข้าและแทนที่ข้อมูลเรียบร้อย (${imported.length} รายการ)`);
    } else {
      setTransactions(prev => [...imported, ...prev]);
      showToast(`เพิ่มข้อมูลใหม่ ${imported.length} รายการสำเร็จ`);
    }
  };

  // Todoist Handlers
  const handleToggleTask = (id: string) => {
    setTodoTasks(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  const handleAddTask = (newTaskData: Omit<TodoTask, 'id' | 'createdAt'>) => {
    const newTask: TodoTask = {
      ...newTaskData,
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString()
    };
    setTodoTasks(prev => [newTask, ...prev]);
    showToast('เพิ่มงานใน Todoist สำเร็จ');
  };

  const handleDeleteTask = (id: string) => {
    setTodoTasks(prev => prev.filter(t => t.id !== id));
    showToast('ลบงานสำเร็จ');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-800 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Left Sidebar Menu */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenNewTx={() => {
          setEditingTransaction(null);
          setIsNewTxModalOpen(true);
        }}
        onOpenAI={() => setIsAIModalOpen(true)}
        onExportCSV={handleExportCSV}
        onImportCSVClick={() => setIsImportModalOpen(true)}
        totalTransactionsCount={transactions.length}
        pendingTasksCount={pendingTasksCount}
        disbursementsCount={disbursements.length}
        pendingDisbursementsCount={pendingDisbursementsCount}
        netBalance={financialSummary.finalBalance}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* Top Header Bar */}
        <Header
          currentTab={currentTab}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenNewTx={() => {
            setEditingTransaction(null);
            setIsNewTxModalOpen(true);
          }}
          onOpenAI={() => setIsAIModalOpen(true)}
          onExportCSV={handleExportCSV}
          onImportCSVClick={() => setIsImportModalOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalTransactionsCount={transactions.length}
        />

        {/* Main View Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {currentTab === 'dashboard' && (
            <DashboardView
              transactions={transactions}
              onNavigateTab={setCurrentTab}
              onFilterProject={(p) => setSelectedProjectFilter(p)}
            />
          )}

          {currentTab === 'disbursements' && (
            <DisbursementsView
              disbursements={disbursements}
              onAddDisbursement={() => {
                setEditingDisbursement(null);
                setIsNewDisbursementModalOpen(true);
              }}
              onEditDisbursement={(d) => {
                setEditingDisbursement(d);
                setIsNewDisbursementModalOpen(true);
              }}
              onDeleteDisbursement={handleDeleteDisbursement}
              onViewDisbursement={(d) => {
                setSelectedDisbursement(d);
                setIsDisbursementDetailOpen(true);
              }}
              onTogglePaid={handleTogglePaidDisbursement}
              onSyncToLedger={handleSyncDisbursementsToLedger}
            />
          )}

          {currentTab === 'transactions' && (
            <TransactionsView
              transactions={transactions}
              onOpenNewTx={() => {
                setEditingTransaction(null);
                setIsNewTxModalOpen(true);
              }}
              onEditTx={(tx) => {
                setEditingTransaction(tx);
                setIsNewTxModalOpen(true);
              }}
              onDeleteTx={handleDeleteTransaction}
              onExportCSV={handleExportCSV}
              initialProjectFilter={selectedProjectFilter}
            />
          )}

          {currentTab === 'projects' && (
            <ProjectsView
              transactions={transactions}
              selectedProjectName={selectedProjectFilter !== 'all' ? selectedProjectFilter : undefined}
              onSelectProject={(p) => setSelectedProjectFilter(p)}
            />
          )}

          {currentTab === 'accounts' && (
            <AccountsView
              transactions={transactions}
            />
          )}

          {currentTab === 'tax_summary' && (
            <TaxSummaryView
              transactions={transactions}
            />
          )}

          {currentTab === 'reports' && (
            <ReportsView
              transactions={transactions}
              onExportCSV={handleExportCSV}
            />
          )}

          {currentTab === 'todoist' && (
            <TodoistView
              tasks={todoTasks}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <NewTransactionModal
        isOpen={isNewTxModalOpen}
        onClose={() => {
          setIsNewTxModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
        projectsList={projectsList}
        accountsList={accountsList}
        companiesList={companiesList}
      />

      <NewDisbursementModal
        isOpen={isNewDisbursementModalOpen}
        onClose={() => {
          setIsNewDisbursementModalOpen(false);
          setEditingDisbursement(null);
        }}
        onSave={handleSaveDisbursement}
        editingDisbursement={editingDisbursement}
        projectsList={projectsList}
        companiesList={companiesList}
        accountsList={accountsList}
      />

      <DisbursementDetailModal
        isOpen={isDisbursementDetailOpen}
        onClose={() => {
          setIsDisbursementDetailOpen(false);
          setSelectedDisbursement(null);
        }}
        disbursement={selectedDisbursement}
        onEdit={(d) => {
          setSelectedDisbursement(null);
          setEditingDisbursement(d);
          setIsNewDisbursementModalOpen(true);
        }}
      />

      <AIAssistantModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        transactions={transactions}
      />

      <CSVImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportCSVSuccess}
      />
    </div>
  );
}
