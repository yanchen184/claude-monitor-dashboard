import { useState, useEffect } from 'react';
import { type MonitorTask } from '../lib/firebase';
import { statusColors, scheduleLabels } from '../lib/types';

interface TaskTableProps {
  tasks: MonitorTask[];
  onDeleteTask?: (taskId: string) => void;
  onUpdateNextRun?: (taskId: string, nextRun: string) => void;
}

// 計算剩餘時間的函數
const getTimeRemaining = (targetTime: string): string => {
  const diff = new Date(targetTime).getTime() - Date.now();
  if (diff <= 0) return '(✓ 已執行)';

  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  if (days > 0) return `(還有 ${days}天${hrs % 24}小時)`;
  if (hrs > 0) return `(還有 ${hrs}小時${mins % 60}分)`;
  return `(還有 ${mins}分鐘)`;
};

// 格式化時間顯示
const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

// 取得狀態顯示
const getStatusDisplay = (task: MonitorTask): { label: string; type: 'success' | 'warning' | 'error' } => {
  if (task.executing) return { label: '執行中', type: 'warning' };
  if (task.completed) return { label: '已完成', type: 'success' };
  return { label: '待執行', type: 'success' };
};

// 取得本地時間字串用於 datetime-local input
const getLocalDateTimeString = (dateString: string): string => {
  const date = new Date(dateString);
  const offset = date.getTimezoneOffset();
  const localTime = new Date(date.getTime() - offset * 60 * 1000);
  return localTime.toISOString().slice(0, 16);
};

// 單一任務行組件
function TaskRow({
  task,
  onDelete,
  onUpdateNextRun
}: {
  task: MonitorTask;
  onDelete?: (taskId: string) => void;
  onUpdateNextRun?: (taskId: string, nextRun: string) => void;
}) {
  const [, setTick] = useState(0);
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [editingNextRun, setEditingNextRun] = useState('');
  const statusInfo = getStatusDisplay(task);
  const colors = statusColors[statusInfo.type];

  // 每分鐘觸發重新渲染以更新倒數計時
  useEffect(() => {
    if (!task.nextRun) return;

    const intervalId = setInterval(() => {
      setTick(t => t + 1);
    }, 60000);

    return () => clearInterval(intervalId);
  }, [task.nextRun]);

  // 計算當前的剩餘時間（每次渲染時計算）
  const timeRemaining = task.nextRun ? getTimeRemaining(task.nextRun) : '';

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(task.id);
  };

  const handleEditTimeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (task.nextRun) {
      setEditingNextRun(getLocalDateTimeString(task.nextRun));
    }
    setIsEditingTime(true);
  };

  const handleSaveTime = () => {
    if (editingNextRun && onUpdateNextRun) {
      onUpdateNextRun(task.id, new Date(editingNextRun).toISOString());
    }
    setIsEditingTime(false);
  };

  const handleCancelEdit = () => {
    setIsEditingTime(false);
    setEditingNextRun('');
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900">{task.name}</div>
        <div className="text-xs text-gray-500">{task.id}</div>
        {task.goal && (
          <div className="mt-1 text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded inline-block">
            目標：{task.goal}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          {scheduleLabels[task.schedule] || task.schedule}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {formatDateTime(task.lastCompleted)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {isEditingTime ? (
          <div className="flex flex-col gap-2">
            <input
              type="datetime-local"
              value={editingNextRun}
              onChange={(e) => setEditingNextRun(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex gap-1">
              <button
                onClick={handleSaveTime}
                className="text-xs bg-primary-600 text-white px-2 py-1 rounded hover:bg-primary-700 transition-colors"
              >
                儲存
              </button>
              <button
                onClick={handleCancelEdit}
                className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <div className="group flex items-center gap-1">
            <div>
              <div className="text-sm text-gray-900">
                {formatDateTime(task.nextRun)}
              </div>
              {task.nextRun && timeRemaining && (
                <div className="text-xs text-primary-600 mt-1">{timeRemaining}</div>
              )}
            </div>
            {onUpdateNextRun && (
              <button
                onClick={handleEditTimeClick}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-primary-600 p-1 rounded transition-all"
                title="修改執行時間"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            )}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          <span className={`w-2 h-2 mr-1.5 rounded-full ${colors.dot}`}></span>
          {statusInfo.label}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <button
          onClick={handleDeleteClick}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
          title="刪除任務"
          aria-label={`刪除任務 ${task.name}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </td>
    </tr>
  );
}

export function TaskTable({ tasks, onDeleteTask, onUpdateNextRun }: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        <p className="mt-4 text-gray-500">尚無監控任務</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                任務名稱
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                排程週期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                上次執行
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                下次執行
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                狀態
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onDelete={onDeleteTask}
                onUpdateNextRun={onUpdateNextRun}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
