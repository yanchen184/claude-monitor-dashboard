import { useState, useEffect } from 'react';
import { statusColors, scheduleLabels } from '../lib/types';

interface TaskCardProps {
  taskId: string;
  taskName: string;
  schedule: string;
  lastRun?: string;
  status?: 'success' | 'warning' | 'error';
  nextRun?: string;
  prompt?: string;
  onClick?: () => void;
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

// 格式化完整時間顯示
const formatFullDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

export function TaskCard({ taskId, taskName, schedule, lastRun, status, nextRun, prompt, onClick }: TaskCardProps) {
  const [isPromptExpanded, setIsPromptExpanded] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const colors = status ? statusColors[status] : statusColors.success;

  // 每分鐘更新倒數計時
  useEffect(() => {
    if (!nextRun) return;

    // 初始化倒數計時
    setTimeRemaining(getTimeRemaining(nextRun));

    // 設定每分鐘更新
    const intervalId = setInterval(() => {
      setTimeRemaining(getTimeRemaining(nextRun));
    }, 60000); // 60 秒

    // 清理函數
    return () => clearInterval(intervalId);
  }, [nextRun]);

  // 處理提示詞預覽（收合時顯示前 50 個字）
  const getPromptPreview = (text: string) => {
    if (text.length <= 50) return text;
    return text.substring(0, 50) + '...';
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-md border ${colors.border} p-6 hover:shadow-lg transition-shadow cursor-pointer`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${colors.dot}`}></span>
            <h3 className="text-lg font-semibold text-gray-800">{taskName}</h3>
          </div>
          <p className="text-sm text-gray-500 mt-1">ID: {taskId}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          {scheduleLabels[schedule] || schedule}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-500">上次執行</p>
          <p className="text-gray-800 font-medium">
            {lastRun ? formatFullDateTime(lastRun) : '尚未執行'}
          </p>
        </div>
        <div>
          <p className="text-gray-500">下次執行</p>
          <p className="text-gray-800 font-medium">
            {nextRun ? formatFullDateTime(nextRun) : '-'}
          </p>
          {nextRun && timeRemaining && (
            <p className="text-primary-600 text-xs mt-1">{timeRemaining}</p>
          )}
        </div>
      </div>

      {/* 提示詞預覽區塊 */}
      {prompt && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500">提示詞內容</span>
              <button
                type="button"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPromptExpanded(!isPromptExpanded);
                }}
              >
                {isPromptExpanded ? '收起' : '查看提示詞'}
              </button>
            </div>
            <div className="text-sm text-gray-700">
              {isPromptExpanded ? (
                <pre className="whitespace-pre-wrap font-sans">{prompt}</pre>
              ) : (
                <p>{getPromptPreview(prompt)}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
