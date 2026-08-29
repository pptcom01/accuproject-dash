import { useState, FormEvent } from 'react';
import { TodoTask } from '../types';
import { formatCurrency } from '../utils/accounting';
import { 
  CheckSquare, 
  Square, 
  Plus, 
  Calendar, 
  Tag, 
  AlertCircle, 
  Sparkles, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Building, 
  ArrowRight,
  ListTodo
} from 'lucide-react';

interface TodoistViewProps {
  tasks: TodoTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<TodoTask, 'id' | 'createdAt'>) => void;
  onDeleteTask: (id: string) => void;
}

export function TodoistView({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask
}: TodoistViewProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'urgent' | 'tax' | 'completed'>('all');
  
  // New task form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('2026-09-15');
  const [priority, setPriority] = useState<'urgent' | 'high' | 'medium' | 'low'>('high');
  const [category, setCategory] = useState<'tax' | 'payroll' | 'contractor' | 'banking' | 'retention' | 'billing' | 'general'>('tax');
  const [amount, setAmount] = useState<string>('');
  const [project, setProject] = useState<string>('(38)ทล.24 อ.ปราสาท-อ.สังขะ ตอน2 จ.สุรินทร์ (ปี2568)');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate,
      priority,
      category,
      completed: false,
      amount: amount ? parseFloat(amount) : undefined,
      project: project || undefined,
      company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
    });

    setTitle('');
    setDescription('');
    setAmount('');
    setIsFormOpen(false);
  };

  const handleGenerateTaxChecklist = () => {
    const defaultTaxItems: Omit<TodoTask, 'id' | 'createdAt'>[] = [
      {
        title: 'ยื่นแบบและชำระ ภ.ง.ด.1 (หักภาษี ณ ที่จ่ายเงินเดือน)',
        description: 'รวมยอดเงินเดือนพนักงาน ~120 ราย ยื่นผ่าน e-Filing กรมสรรพากร',
        dueDate: '2026-09-15',
        priority: 'urgent',
        category: 'tax',
        completed: false,
        amount: 87500,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      },
      {
        title: 'ยื่นแบบและชำระ ภ.ง.ด.3 (หัก ณ ที่จ่ายบุคคลธรรมดา)',
        description: 'รวบรวมใบเสร็จค่าจ้างช่างและผู้รับเหมาบุคคลธรรมดา',
        dueDate: '2026-09-15',
        priority: 'urgent',
        category: 'tax',
        completed: false,
        amount: 35000,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      },
      {
        title: 'ยื่นแบบและชำระ ภ.ง.ด.53 (หัก ณ ที่จ่ายนิติบุคคล)',
        description: 'ซัพพลายเออร์วัสดุ, ค่าคอนกรีต, ค่าอะไหล่, ค่าเช่า',
        dueDate: '2026-09-15',
        priority: 'urgent',
        category: 'tax',
        completed: false,
        amount: 150000,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      },
      {
        title: 'ยื่นแบบและชำระภาษีมูลค่าเพิ่ม ภ.พ.30 ประจำเดือน',
        description: 'สรุปภาษีซื้อ-ภาษีขาย โครงการ ทล.24 และส่วนกลาง',
        dueDate: '2026-09-23',
        priority: 'high',
        category: 'tax',
        completed: false,
        amount: 45000,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      },
      {
        title: 'นำส่งเงินสมทบกองทุนประกันสังคม (สปส.) ประจำเดือน',
        description: 'ชำระผ่านระบบ e-Payment ประกันสังคม',
        dueDate: '2026-09-15',
        priority: 'high',
        category: 'payroll',
        completed: false,
        amount: 152000,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      },
      {
        title: 'หักและนำส่งเงินกองทุน กยศ. ประจำเดือน',
        description: 'นำส่งข้อมูลยอดหักเงินเดือนพนักงานกู้ยืม กยศ.',
        dueDate: '2026-09-15',
        priority: 'medium',
        category: 'tax',
        completed: false,
        amount: 9500,
        company: 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด'
      }
    ];

    defaultTaxItems.forEach(item => onAddTask(item));
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    if (filter === 'urgent') return t.priority === 'urgent' && !t.completed;
    if (filter === 'tax') return t.category === 'tax' && !t.completed;
    return true;
  });

  const pendingCount = tasks.filter(t => !t.completed).length;
  const urgentCount = tasks.filter(t => t.priority === 'urgent' && !t.completed).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ListTodo className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-bold text-slate-900">
              Todoist ติดตามงานบัญชีและภาษี
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            เช็คลิสต์กำหนดชำระภาษี, เบิกค่างวดงานทางหลวง, เงินเดือน, และคืนเงินประกันผลงาน
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerateTaxChecklist}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="เพิ่มงานภาษี ภงด. 1, 3, 53, ภพ.30, สปส. อัตโนมัติ"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>สร้างเช็คลิสต์ภาษีประจำเดือน</span>
          </button>
          
          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มงานใหม่</span>
          </button>
        </div>
      </div>

      {/* Quick Add Form Box */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-red-200 shadow-md space-y-3">
          <h4 className="text-sm font-bold text-slate-900">เพิ่มรายการงานบัญชีใหม่</h4>
          
          <div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ชื่องาน เช่น ตรวจสอบใบกำกับภาษี บมจ.ดูโฮม ยอดเดือนนี้..."
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
            />
          </div>

          <div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
              rows={2}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">กำหนดส่ง (Due Date)</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">ความสำคัญ (Priority)</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
              >
                <option value="urgent">🔴 ด่วนที่สุด (Urgent)</option>
                <option value="high">🟠 สำคัญมาก (High)</option>
                <option value="medium">🟡 ปานกลาง (Medium)</option>
                <option value="low">🟢 ทั่วไป (Low)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">หมวดหมู่งาน</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
              >
                <option value="tax">ภาษี & สรรพากร</option>
                <option value="payroll">เงินเดือน & ประกันสังคม</option>
                <option value="contractor">ผู้รับเหมา & ซัพพลายเออร์</option>
                <option value="banking">ธนาคาร & ตั๋วสัญญา</option>
                <option value="retention">เงินประกันผลงาน</option>
                <option value="billing">เบิกค่างวดงานทางหลวง</option>
                <option value="general">งานทั่วไป</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">ยอดเงินที่เกี่ยวข้อง (บาท)</label>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="ระบุจำนวนเงิน (ถ้ามี)"
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm cursor-pointer"
            >
              บันทึกงาน
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            filter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          ทั้งหมด ({tasks.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            filter === 'pending' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          รอดำเนินการ ({pendingCount})
        </button>
        <button
          onClick={() => setFilter('urgent')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
            filter === 'urgent' ? 'bg-red-600 text-white' : 'bg-white text-red-600 hover:bg-red-50 border border-red-200'
          }`}
        >
          <Flame className="w-3 h-3" />
          <span>ด่วนที่สุด ({urgentCount})</span>
        </button>
        <button
          onClick={() => setFilter('tax')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            filter === 'tax' ? 'bg-blue-600 text-white' : 'bg-white text-blue-600 hover:bg-blue-50 border border-blue-200'
          }`}
        >
          งานภาษี & สปส.
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            filter === 'completed' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          เสร็จสิ้นแล้ว ({tasks.filter(t => t.completed).length})
        </button>
      </div>

      {/* Task List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-medium text-slate-600">ไม่มีรายการงานในตัวกรองนี้</p>
            <p className="text-xs text-slate-400 mt-1">กดปุ่ม 'เพิ่มงานใหม่' หรือ 'สร้างเช็คลิสต์ภาษีประจำเดือน' เพื่อเริ่มต้น</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 flex items-start justify-between gap-3 hover:bg-slate-50/80 transition-colors group ${
                task.completed ? 'bg-slate-50/40 opacity-70' : ''
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                {/* Custom Checkbox */}
                <button
                  onClick={() => onToggleTask(task.id)}
                  className="mt-0.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                >
                  {task.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className={`w-5 h-5 ${
                      task.priority === 'urgent' ? 'text-red-500' : 'text-slate-300'
                    }`} />
                  )}
                </button>

                <div className="min-w-0">
                  <h4 className={`text-xs sm:text-sm font-semibold text-slate-900 leading-snug ${
                    task.completed ? 'line-through text-slate-400' : ''
                  }`}>
                    {task.title}
                  </h4>

                  {task.description && (
                    <p className={`text-xs text-slate-500 mt-0.5 leading-relaxed ${
                      task.completed ? 'line-through text-slate-400' : ''
                    }`}>
                      {task.description}
                    </p>
                  )}

                  {/* Badges & Meta */}
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px]">
                    {/* Due Date */}
                    <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-medium">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>ครบกำหนด: {task.dueDate}</span>
                    </span>

                    {/* Priority Tag */}
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                      task.priority === 'high' ? 'bg-amber-100 text-amber-800' :
                      task.priority === 'medium' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {task.priority === 'urgent' ? 'ด่วนที่สุด' :
                       task.priority === 'high' ? 'สำคัญมาก' :
                       task.priority === 'medium' ? 'ปานกลาง' : 'ทั่วไป'}
                    </span>

                    {/* Category Tag */}
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {task.category === 'tax' ? 'ภาษีสรรพากร' :
                       task.category === 'payroll' ? 'เงินเดือน/สปส.' :
                       task.category === 'contractor' ? 'ผู้รับเหมาช่วง' :
                       task.category === 'banking' ? 'การเงิน/ธนาคาร' :
                       task.category === 'retention' ? 'เงินประกันผลงาน' :
                       task.category === 'billing' ? 'เบิกค่างวดงาน' : 'ทั่วไป'}
                    </span>

                    {/* Related Amount */}
                    {task.amount && task.amount > 0 && (
                      <span className="font-bold text-slate-800 font-mono">
                        {formatCurrency(task.amount)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Delete Button */}
              <button
                onClick={() => onDeleteTask(task.id)}
                className="p-1 text-slate-300 hover:text-rose-600 rounded opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                title="ลบงานนี้"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
