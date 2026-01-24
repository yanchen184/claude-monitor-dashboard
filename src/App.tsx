import { useState, useEffect } from 'react';
import { Header, TaskTable, LogTable, LogDetail, StatsCard, WorkflowDiagram, ConfirmModal, AddTaskModal } from './components';
import { type TaskFormData } from './components/AddTaskModal';
import {
  getMonitorLogs,
  deleteMonitorTask,
  updateTaskNextRun,
  addMonitorTask,
  subscribeToTasks,
  type MonitorLog,
  type MonitorTask
} from './lib/firebase';

// 模擬日誌資料（實際使用時從 Firebase 取得）
const fallbackLogs: MonitorLog[] = [
  {
    id: '1',
    taskId: 'seo-ai-lecturer',
    taskName: 'AI講師陳彥彤 SEO 監控',
    executedAt: '2026-01-24T10:30:00+08:00',
    status: 'success',
    results: {
      siteStatus: 200,
      responseTime: 450,
      keywordRanking: {
        'AI講師': '未收錄',
        'AI講師陳彥彤': '未收錄',
      },
    },
    conclusion: '網站運行正常，Google 尚未收錄，建議提交 Search Console',
    nextActions: [
      '提交 sitemap 到 Google Search Console',
      '在社群媒體分享網站連結',
    ],
  },
  {
    id: '2',
    taskId: 'seo-java-concurrency',
    taskName: 'Java 高併發完全指南 SEO 監控',
    executedAt: '2026-01-24T11:50:00+08:00',
    status: 'success',
    results: {
      siteStatus: 200,
      responseTime: 380,
      keywordRanking: {
        'Java 高併發': '未收錄',
        'Java 併發指南': '未收錄',
      },
    },
    conclusion: '網站運行正常，SEO 優化進行中',
    nextActions: [
      '增加反向連結',
      '優化頁面載入速度',
    ],
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'workflow'>('dashboard');
  const [logs, setLogs] = useState<MonitorLog[]>(fallbackLogs);
  const [selectedLog, setSelectedLog] = useState<MonitorLog | null>(null);
  const [loading, setLoading] = useState(false);

  // Firebase 任務狀態
  const [tasks, setTasks] = useState<MonitorTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  // 刪除任務相關狀態
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<MonitorTask | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // 新增任務相關狀態
  const [addModalOpen, setAddModalOpen] = useState(false);

  // 訂閱 Firebase 任務更新
  useEffect(() => {
    setTasksLoading(true);
    const unsubscribe = subscribeToTasks((firebaseTasks) => {
      setTasks(firebaseTasks);
      setTasksLoading(false);
    });

    // 清理函數
    return () => {
      unsubscribe();
    };
  }, []);

  // 載入日誌
  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      try {
        const fetchedLogs = await getMonitorLogs();
        if (fetchedLogs.length > 0) {
          setLogs(fetchedLogs);
        }
      } catch (error) {
        console.error('Failed to load logs:', error);
        // 使用模擬資料
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  // 刪除任務處理器
  const handleDeleteClick = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setTaskToDelete(task);
      setDeleteModalOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;

    setDeleteLoading(true);
    try {
      await deleteMonitorTask(taskToDelete.id);
      setDeleteModalOpen(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error('Failed to delete task:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  // 更新任務執行時間處理器
  const handleUpdateNextRun = async (taskId: string, nextRun: string) => {
    try {
      await updateTaskNextRun(taskId, nextRun);
    } catch (error) {
      console.error('Failed to update task next run:', error);
    }
  };

  // 新增任務處理器
  const handleAddTask = async (taskData: TaskFormData) => {
    await addMonitorTask(taskData);
  };

  // 計算統計
  const totalTasks = tasks.length;
  const successCount = logs.filter(log => log.status === 'success').length;
  const totalLogs = logs.length;
  const successRate = totalLogs > 0 ? Math.round((successCount / totalLogs) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <Header title="監控儀表板" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab 導航 */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'dashboard' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            監控儀表板
          </button>
          <button
            onClick={() => setActiveTab('workflow')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'workflow' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            流程說明
          </button>
        </div>

        {/* 根據 activeTab 顯示不同內容 */}
        {activeTab === 'dashboard' ? (
          <>
        {/* 統計卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="監控任務"
            value={totalTasks}
            subtitle="目前追蹤中"
            icon="tasks"
            color="blue"
          />
          <StatsCard
            title="成功率"
            value={`${successRate}%`}
            subtitle={`${successCount}/${totalLogs} 次執行成功`}
            icon="success"
            color="green"
          />
          <StatsCard
            title="執行記錄"
            value={totalLogs}
            subtitle="總執行次數"
            icon="logs"
            color="purple"
          />
          <StatsCard
            title="最近執行"
            value={logs.length > 0 ? new Date(logs[0].executedAt).toLocaleDateString('zh-TW') : '-'}
            subtitle={logs.length > 0 ? logs[0].taskName : '尚無記錄'}
            icon="time"
            color="orange"
          />
        </div>

        {/* 任務列表 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              監控任務
              {tasks.length > 0 && (
                <span className="ml-2 text-sm font-normal text-green-600">(Firebase 即時同步)</span>
              )}
            </h2>
            <button
              onClick={() => setAddModalOpen(true)}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              新增任務
            </button>
          </div>
          {tasksLoading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">載入任務中...</p>
            </div>
          ) : (
            <TaskTable
              tasks={tasks}
              onDeleteTask={handleDeleteClick}
              onUpdateNextRun={handleUpdateNextRun}
            />
          )}
        </section>

        {/* 執行記錄 */}
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-4">執行記錄</h2>
          {loading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">載入中...</p>
            </div>
          ) : (
            <LogTable logs={logs} onSelectLog={setSelectedLog} />
          )}
        </section>
          </>
        ) : (
          <WorkflowDiagram />
        )}
      </main>

      {/* 日誌詳情 Modal */}
      {selectedLog && (
        <LogDetail log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}

      {/* 刪除確認 Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="刪除監控任務"
        message={`確定要刪除任務「${taskToDelete?.name || ''}」嗎？此操作無法復原。`}
        confirmText="刪除"
        cancelText="取消"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteLoading}
      />

      {/* 新增任務 Modal */}
      <AddTaskModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddTask}
      />

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            Claude Code 監控系統 v1.2.0 |
            <a
              href="https://github.com/yanchen184"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 ml-1"
            >
              yanchen184
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
