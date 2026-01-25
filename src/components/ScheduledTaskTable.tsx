import { useState, useEffect } from 'react';
import { type ScheduledTask, taskStatusColors, taskStatusLabels } from '../lib/types';

interface ScheduledTaskTableProps {
  tasks: ScheduledTask[];
  onSelectTask: (task: ScheduledTask) => void;
  onDeleteTask: (taskId: string) => void;
}

// 計算剩餘時間的函數
const getTimeRemaining = (targetTime: string): { text: string; isTriggered: boolean } => {
  const diff = new Date(targetTime).getTime() - Date.now();
  if (diff <= 0) return { text: '已觸發', isTriggered: true };

  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  if (days > 0) return { text: `${days}天${hrs % 24}小時`, isTriggered: false };
  if (hrs > 0) return { text: `${hrs}小時${mins % 60}分`, isTriggered: false };
  return { text: `${mins}分鐘`, isTriggered: false };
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

// 截斷文字
const truncateText = (text: string | null, maxLength: number): string => {
  if (!text) return '-';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// 單一任務行組件
function ScheduledTaskRow({
  task,
  onSelect,
  onDelete
}: {
  task: ScheduledTask;
  onSelect: (task: ScheduledTask) => void;
  onDelete: (taskId: string) => void;
}) {
  const [, setTick] = useState(0);
  const colors = taskStatusColors[task.status];
  const statusLabel = taskStatusLabels[task.status];

  // 每分鐘觸發重新渲染以更新倒數計時
  useEffect(() => {
    const intervalId = setInterval(() => {
      setTick(t => t + 1);
    }, 60000);

    return () => clearInterval(intervalId);
  }, []);

  const timeRemaining = getTimeRemaining(task.trigger_time);

  const handleRowClick = () => {
    onSelect(task);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  };

  return (
    <tr
      onClick={handleRowClick}
      className="hover:bg-gray-50 cursor-pointer transition-colors"
    >
      {/* 任務名稱 */}
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900">{task.name}</div>
        <div className="text-xs text-gray-500 mt-1">{truncateText(task.goal, 50)}</div>
      </td>

      {/* 觸發時間 */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {formatDateTime(task.trigger_time)}
        </div>
        <div className={`text-xs mt-1 flex items-center gap-1 ${timeRemaining.isTriggered ? 'text-green-600' : 'text-primary-600'}`}>
          {timeRemaining.isTriggered ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {timeRemaining.text}
            </>
          ) : (
            `還有 ${timeRemaining.text}`
          )}
        </div>
      </td>

      {/* 狀態 */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          <span
            className={`w-2 h-2 mr-1.5 rounded-full ${colors.dot} ${task.status === 'running' ? 'animate-pulse' : ''}`}
          />
          {statusLabel}
        </span>
      </td>

      {/* 重試次數 */}
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <span className="text-sm text-gray-700">
          {task.retry_count} / {task.max_retries}
        </span>
      </td>

      {/* 結果摘要 */}
      <td className="px-6 py-4">
        <div className="text-sm text-gray-600 max-w-xs">
          {truncateText(task.result_summary, 60)}
        </div>
      </td>

      {/* 操作 */}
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

export function ScheduledTaskTable({ tasks, onSelectTask, onDeleteTask }: ScheduledTaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="mt-4 text-gray-500">尚無排程任務</p>
        <p className="mt-2 text-sm text-gray-400">新任務將由排程 API 自動建立</p>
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
                觸發時間
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                狀態
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                重試
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                結果摘要
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tasks.map((task) => (
              <ScheduledTaskRow
                key={task.id}
                task={task}
                onSelect={onSelectTask}
                onDelete={onDeleteTask}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
