import { useState, useEffect, useMemo } from 'react';
import { Header, StatsCard, WorkflowDiagram, ConfirmModal, ScheduledTaskTable, TaskDetailModal, StatusFilter, CreateTaskModal } from './components';
import { type NewTaskData } from './components/CreateTaskModal';
import { type FilterStatus } from './components/StatusFilter';
import {
  subscribeToScheduledTasks,
  deleteScheduledTask,
  updateScheduledTask,
  rescheduleFailedTask,
  createScheduledTask,
} from './lib/firebase';
import { type ScheduledTask } from './lib/types';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'workflow'>('dashboard');

  // 排程任務狀態
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  // 任務詳情 Modal 狀態
  const [selectedTask, setSelectedTask] = useState<ScheduledTask | null>(null);

  // 刪除任務相關狀態
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<ScheduledTask | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // 建立任務 Modal 狀態
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // 訂閱 Firebase 排程任務更新
  useEffect(() => {
    setTasksLoading(true);
    const unsubscribe = subscribeToScheduledTasks((firebaseTasks) => {
      setTasks(firebaseTasks);
      setTasksLoading(false);
    });

    // 清理函數
    return () => {
      unsubscribe();
    };
  }, []);

  // 根據狀態篩選任務
  const filteredTasks = useMemo(() => {
    if (statusFilter === 'all') return tasks;
    return tasks.filter(task => task.status === statusFilter);
  }, [tasks, statusFilter]);

  // 計算各狀態數量
  const statusCounts = useMemo(() => {
    const counts: Record<FilterStatus, number> = {
      all: tasks.length,
      pending: 0,
      running: 0,
      completed: 0,
      failed: 0,
      failed_retry: 0,
    };

    tasks.forEach(task => {
      counts[task.status]++;
    });

    return counts;
  }, [tasks]);

  // 選擇任務查看詳情
  const handleSelectTask = (task: ScheduledTask) => {
    setSelectedTask(task);
  };

  // 關閉任務詳情
  const handleCloseDetail = () => {
    setSelectedTask(null);
  };

  // 刪除任務處理器（從表格或詳情頁觸發）
  const handleDeleteClick = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setTaskToDelete(task);
      setDeleteModalOpen(true);
    }
  };

  // 確認刪除
  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;

    setDeleteLoading(true);
    try {
      await deleteScheduledTask(taskToDelete.id);
      setDeleteModalOpen(false);
      setTaskToDelete(null);
      // 如果是從詳情頁刪除的，也關閉詳情頁
      if (selectedTask?.id === taskToDelete.id) {
        setSelectedTask(null);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  // 取消刪除
  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  // 從詳情頁刪除任務
  const handleDeleteFromDetail = (taskId: string) => {
    handleDeleteClick(taskId);
  };

  // 更新任務設定
  const handleUpdateTask = async (
    taskId: string,
    updates: Partial<Pick<ScheduledTask, 'max_retries' | 'retry_delay_minutes' | 'timeout_seconds' | 'additional_prompt'>>
  ) => {
    try {
      await updateScheduledTask(taskId, updates);
      // Firebase 會自動同步更新，不需要手動更新 state
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error; // 讓 Modal 知道更新失敗
    }
  };

  // 更新額外提示詞（失敗任務會自動重新排程到下一分鐘）
  const handleUpdateAdditionalPrompt = async (taskId: string, additionalPrompt: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // 如果任務是失敗狀態，使用 rescheduleFailedTask 自動重新排程
    if (task.status === 'failed' || task.status === 'failed_retry') {
      await rescheduleFailedTask(taskId, additionalPrompt);
    } else {
      // 其他狀態只更新額外提示詞
      await handleUpdateTask(taskId, { additional_prompt: additionalPrompt });
    }
  };

  // 建立新任務
  const handleCreateTask = async (taskData: NewTaskData) => {
    await createScheduledTask({
      name: taskData.name,
      goal: taskData.goal,
      prompt: taskData.prompt,
      trigger_time: taskData.trigger_time,
      max_retries: taskData.max_retries,
      retry_delay_minutes: taskData.retry_delay_minutes,
      timeout_seconds: taskData.timeout_seconds,
    });
  };

  // 計算統計數據
  const pendingCount = statusCounts.pending;
  const runningCount = statusCounts.running;
  const completedCount = statusCounts.completed;
  const failedCount = statusCounts.failed + statusCounts.failed_retry;

  // 找到下一個即將執行的任務
  const nextPendingTask = useMemo(() => {
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length === 0) return null;
    return pendingTasks.reduce((earliest, task) => {
      return new Date(task.trigger_time) < new Date(earliest.trigger_time) ? task : earliest;
    });
  }, [tasks]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header title="Claude Task Scheduler" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab 導航 */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'dashboard' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            排程儀表板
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
                title="待執行"
                value={pendingCount}
                subtitle="排隊等待中"
                icon="tasks"
                color="blue"
              />
              <StatsCard
                title="執行中"
                value={runningCount}
                subtitle="正在處理"
                icon="time"
                color="orange"
              />
              <StatsCard
                title="已完成"
                value={completedCount}
                subtitle="成功執行"
                icon="success"
                color="green"
              />
              <StatsCard
                title="失敗"
                value={failedCount}
                subtitle="需要關注"
                icon="logs"
                color="purple"
              />
            </div>

            {/* 下一個任務提示 */}
            {nextPendingTask && (
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-4 mb-6 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-white/20 rounded-lg p-3 mr-4">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-white/80">下一個任務</p>
                      <p className="font-semibold">{nextPendingTask.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white/80">排定時間</p>
                    <p className="font-mono">
                      {new Date(nextPendingTask.trigger_time).toLocaleString('zh-TW', {
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false
                      })}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 狀態篩選 */}
            <section className="mb-6">
              <StatusFilter
                currentFilter={statusFilter}
                onFilterChange={setStatusFilter}
                counts={statusCounts}
              />
            </section>

            {/* 任務列表 */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  排程任務
                  {tasks.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-green-600">(Firebase 即時同步)</span>
                  )}
                </h2>
                <button
                  onClick={() => setCreateModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white
                    bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 4v16m8-8H4" />
                  </svg>
                  建立任務
                </button>
              </div>
              {tasksLoading ? (
                <div className="bg-white rounded-xl shadow-md p-8 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                  <p className="mt-4 text-gray-500">載入任務中...</p>
                </div>
              ) : (
                <ScheduledTaskTable
                  tasks={filteredTasks}
                  onSelectTask={handleSelectTask}
                  onDeleteTask={handleDeleteClick}
                  onUpdateAdditionalPrompt={handleUpdateAdditionalPrompt}
                />
              )}
            </section>
          </>
        ) : (
          <WorkflowDiagram />
        )}
      </main>

      {/* 任務詳情 Modal */}
      <TaskDetailModal
        task={selectedTask}
        onClose={handleCloseDetail}
        onDelete={handleDeleteFromDetail}
        onUpdate={handleUpdateTask}
        isDeleting={deleteLoading && selectedTask?.id === taskToDelete?.id}
      />

      {/* 刪除確認 Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="刪除排程任務"
        message={`確定要刪除任務「${taskToDelete?.name || ''}」嗎？此操作無法復原。`}
        confirmText="刪除"
        cancelText="取消"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={deleteLoading}
      />

      {/* 建立任務 Modal */}
      <CreateTaskModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateTask}
      />

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            Claude Task Scheduler v2.5.0 |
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
