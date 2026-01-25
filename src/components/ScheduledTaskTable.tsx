import { useState, useEffect } from 'react';
import {
  type ScheduledTask,
  type ExecutionRecord,
  taskStatusLabels
} from '../lib/types';

interface ScheduledTaskTableProps {
  tasks: ScheduledTask[];
  onSelectTask: (task: ScheduledTask) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateAdditionalPrompt?: (taskId: string, additionalPrompt: string) => Promise<void>;
}

// 狀態樣式配置
const statusStyles = {
  pending: {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-300',
    dot: 'bg-slate-400',
  },
  running: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-300',
    dot: 'bg-blue-500',
  },
  completed: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-300',
    dot: 'bg-emerald-500',
  },
  failed: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-300',
    dot: 'bg-rose-500',
  },
  failed_retry: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-300',
    dot: 'bg-amber-500',
  },
};

// 計算剩餘時間
const getTimeRemaining = (targetTime: string) => {
  const diff = new Date(targetTime).getTime() - Date.now();
  if (diff <= 0) return { text: '已觸發', isTriggered: true };

  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  if (days > 0) return { text: `${days}天${hrs % 24}時`, isTriggered: false };
  if (hrs > 0) return { text: `${hrs}時${mins % 60}分`, isTriggered: false };
  return { text: `${mins}分鐘`, isTriggered: false };
};

// 格式化時間
const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-TW', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

// 執行歷史項目
function ExecutionHistoryItem({ record, isLatest }: {
  record: ExecutionRecord;
  isLatest: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="flex flex-col items-center">
        <div className={`w-2.5 h-2.5 rounded-full ${
          record.goal_achieved ? 'bg-emerald-500' : 'bg-rose-500'
        } ${isLatest ? 'ring-2 ring-offset-2 ring-primary-300' : ''}`} />
        {!isLatest && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{formatDateTime(record.timestamp)}</span>
          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
            record.goal_achieved
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}>
            {record.goal_achieved ? '目標達成' : '目標未達成'}
          </span>
        </div>
        {record.summary && record.summary.length > 80 ? (
          <details className="mt-1">
            <summary className="text-sm text-gray-700 cursor-pointer hover:text-gray-900">
              {record.summary.substring(0, 80)}...
            </summary>
            <p className="mt-1 text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-2 rounded">
              {record.summary}
            </p>
          </details>
        ) : (
          <p className="mt-1 text-sm text-gray-700">
            {record.summary || '無摘要'}
          </p>
        )}
        {record.action_taken && (
          <details className="mt-1">
            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
              修正動作：{record.action_taken.substring(0, 50)}...
            </summary>
            <p className="mt-1 text-xs text-gray-600 whitespace-pre-wrap bg-gray-50 p-2 rounded">
              {record.action_taken}
            </p>
          </details>
        )}
      </div>
    </div>
  );
}

// 額外提示詞輸入區
function AdditionalPromptInput({
  taskId,
  currentPrompt,
  isFailed,
  onSave,
}: {
  taskId: string;
  currentPrompt: string | null;
  isFailed: boolean;
  onSave?: (taskId: string, prompt: string) => Promise<void>;
}) {
  const [prompt, setPrompt] = useState(currentPrompt || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!prompt.trim() || !onSave) return;
    setIsSaving(true);
    try {
      await onSave(taskId, prompt);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-4 p-4 bg-amber-50/50 border border-amber-200 rounded-lg">
      <label className="flex items-center gap-2 text-sm font-medium text-amber-700 mb-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        額外提示詞{isFailed ? '（存檔後自動排程於 1 分鐘後重試）' : '（下次重試時會加入）'}
      </label>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="請描述如何修正問題，例如：&#10;- 請將 20260122 資料夾重新命名為 20260125&#10;- API 金鑰已過期，請使用新的&#10;- 目標網址已變更為 https://..."
        className="w-full h-24 px-3 py-2 text-sm border border-amber-200 rounded-lg
          focus:ring-2 focus:ring-amber-300 focus:border-amber-300
          placeholder:text-gray-400 resize-none bg-white"
      />
      <div className="flex justify-between items-center mt-3">
        <span className="text-xs text-gray-500">
          {isFailed
            ? '存檔後任務會自動重新排程，於下一分鐘執行'
            : '提示：成功執行後會自動清除'}
        </span>
        <button
          onClick={handleSave}
          disabled={!prompt.trim() || isSaving}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            saved
              ? 'bg-emerald-600 text-white'
              : isFailed
                ? 'bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed'
                : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        >
          {isSaving ? '處理中...' : saved ? '已排程' : isFailed ? '存檔並重新排程' : '儲存提示詞'}
        </button>
      </div>
    </div>
  );
}

// 可展開的任務行
function ExpandableTaskRow({
  task,
  onSelect,
  onDelete,
  onUpdateAdditionalPrompt,
}: {
  task: ScheduledTask;
  onSelect: (task: ScheduledTask) => void;
  onDelete: (taskId: string) => void;
  onUpdateAdditionalPrompt?: (taskId: string, prompt: string) => Promise<void>;
}) {
  // 失敗狀態預設展開
  const [isExpanded, setIsExpanded] = useState(
    task.status === 'failed' || task.status === 'failed_retry'
  );
  const [, setTick] = useState(0);

  const styles = statusStyles[task.status];
  const timeRemaining = getTimeRemaining(task.trigger_time);
  const executionHistory = Array.isArray(task.execution_history) ? task.execution_history : [];
  const historyCount = executionHistory.length;
  const latestExecution = executionHistory[executionHistory.length - 1];
  const isFailed = task.status === 'failed' || task.status === 'failed_retry';

  // 每分鐘更新倒數
  useEffect(() => {
    const intervalId = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(intervalId);
  }, []);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleViewDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(task);
  };

  return (
    <div className={`border-l-4 ${styles.border} bg-white hover:bg-gray-50/50
      transition-all duration-200`}>
      {/* 主行 */}
      <div className="flex items-center px-4 py-3">
        {/* 狀態指示 */}
        <div className="flex-shrink-0 w-24">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
            text-xs font-medium ${styles.bg} ${styles.text}`}>
            <span className={`w-2 h-2 rounded-full ${styles.dot} ${
              task.status === 'running' ? 'animate-pulse' : ''
            }`} />
            {taskStatusLabels[task.status]}
          </span>
        </div>

        {/* 任務名稱與目標 */}
        <div className="flex-1 min-w-0 px-4">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {task.name}
          </h3>
          <p className="text-xs text-gray-500 truncate mt-0.5">
            {task.goal}
          </p>
        </div>

        {/* 觸發時間 */}
        <div className="hidden sm:block flex-shrink-0 w-32 text-center">
          <div className="text-sm text-gray-700">
            {formatDateTime(task.trigger_time)}
          </div>
          <div className={`text-xs mt-0.5 ${
            timeRemaining.isTriggered ? 'text-emerald-600' : 'text-primary-600'
          }`}>
            {timeRemaining.isTriggered ? '已觸發' : `剩餘 ${timeRemaining.text}`}
          </div>
        </div>

        {/* 重試次數 */}
        <div className="hidden md:flex flex-shrink-0 w-16 items-center justify-center">
          <span className={`text-sm font-medium ${
            task.retry_count > 0 ? 'text-amber-600' : 'text-gray-500'
          }`}>
            {task.retry_count}/{task.max_retries}
          </span>
        </div>

        {/* 快速操作 */}
        <div className="flex-shrink-0 flex items-center gap-1">
          {/* 查看詳情按鈕 */}
          <button
            onClick={handleViewDetail}
            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50
              rounded-lg transition-colors"
            title="查看詳情"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>

          {/* 展開按鈕 */}
          <button
            onClick={handleExpand}
            className={`p-2 rounded-lg transition-all ${
              isExpanded
                ? 'bg-primary-100 text-primary-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
            title={isExpanded ? '收合' : '展開'}
          >
            <svg
              className={`w-5 h-5 transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* 刪除按鈕 */}
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50
              rounded-lg transition-colors"
            title="刪除任務"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 展開區域 */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="px-4 pb-4 border-t border-gray-100">
          {/* 最新執行結果 */}
          {latestExecution && (
            <div className="mt-4">
              <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-500
                uppercase tracking-wide mb-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                最新執行結果
              </h4>
              <div className={`p-3 rounded-lg border ${
                latestExecution.goal_achieved
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}>
                <div className="flex items-start gap-2">
                  {latestExecution.goal_achieved ? (
                    <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5"
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5"
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${
                      latestExecution.goal_achieved ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
                      {latestExecution.goal_achieved ? '目標達成' : '目標未達成'}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {latestExecution.summary || task.result_summary || '無摘要資訊'}
                    </p>
                    {latestExecution.output_preview && (
                      <details className="mt-2">
                        <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                          查看輸出預覽
                        </summary>
                        <pre className="mt-2 p-2 text-xs bg-gray-900 text-gray-100
                          rounded overflow-x-auto max-h-32">
                          {latestExecution.output_preview}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 執行歷史 */}
          {historyCount > 1 && (
            <div className="mt-4">
              <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-500
                uppercase tracking-wide mb-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                執行歷史（{historyCount} 次）
              </h4>
              <div className="pl-1 max-h-48 overflow-y-auto">
                {executionHistory.slice().reverse().slice(0, 5).map((record, idx) => (
                  <ExecutionHistoryItem
                    key={record.timestamp}
                    record={record}
                    isLatest={idx === 0}
                  />
                ))}
                {historyCount > 5 && (
                  <button
                    onClick={handleViewDetail}
                    className="text-xs text-primary-600 hover:text-primary-700
                      hover:underline mt-2"
                  >
                    查看全部 {historyCount} 筆記錄
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 額外提示詞輸入（失敗時或有重試時顯示） */}
          {(isFailed || task.retry_count > 0) && task.status !== 'completed' && (
            <AdditionalPromptInput
              taskId={task.id}
              currentPrompt={task.additional_prompt}
              isFailed={isFailed}
              onSave={onUpdateAdditionalPrompt}
            />
          )}

          {/* 已儲存的額外提示詞顯示 */}
          {task.additional_prompt && task.status === 'pending' && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-700 mb-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                已設定額外提示詞
              </div>
              <p className="text-sm text-gray-600">{task.additional_prompt}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 每頁顯示數量選項
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

// 主表格元件
export function ScheduledTaskTable({
  tasks,
  onSelectTask,
  onDeleteTask,
  onUpdateAdditionalPrompt,
}: ScheduledTaskTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 按觸發時間排序：時間近的在前面
  const sortedTasks = [...tasks].sort((a, b) => {
    return new Date(a.trigger_time).getTime() - new Date(b.trigger_time).getTime();
  });

  // 計算分頁
  const totalPages = Math.ceil(sortedTasks.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedTasks = sortedTasks.slice(startIndex, endIndex);

  // 當 tasks 或 pageSize 改變時，確保 currentPage 有效
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [tasks.length, pageSize, currentPage, totalPages]);

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-gray-900">尚無排程任務</h3>
        <p className="mt-2 text-sm text-gray-500">新任務將由 Claude Task Scheduler API 自動建立</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* 表頭 */}
      <div className="hidden sm:flex items-center px-4 py-3 bg-gray-50 border-b border-gray-100">
        <div className="w-24 text-xs font-semibold text-gray-500 uppercase">狀態</div>
        <div className="flex-1 text-xs font-semibold text-gray-500 uppercase px-4">任務</div>
        <div className="w-32 text-xs font-semibold text-gray-500 uppercase text-center">觸發時間</div>
        <div className="hidden md:block w-16 text-xs font-semibold text-gray-500 uppercase text-center">重試</div>
        <div className="w-28 text-xs font-semibold text-gray-500 uppercase text-right">操作</div>
      </div>

      {/* 任務列表 */}
      <div className="divide-y divide-gray-100">
        {paginatedTasks.map((task) => (
          <ExpandableTaskRow
            key={task.id}
            task={task}
            onSelect={onSelectTask}
            onDelete={onDeleteTask}
            onUpdateAdditionalPrompt={onUpdateAdditionalPrompt}
          />
        ))}
      </div>

      {/* 分頁控制 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-100">
          {/* 左側：顯示資訊 */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              顯示 {startIndex + 1}-{Math.min(endIndex, sortedTasks.length)} / 共 {sortedTasks.length} 筆
            </span>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500">每頁</label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 text-sm border border-gray-300 rounded-lg
                  focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              >
                {PAGE_SIZE_OPTIONS.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
              <span className="text-sm text-gray-500">筆</span>
            </div>
          </div>

          {/* 右側：分頁按鈕 */}
          <div className="flex items-center gap-1">
            {/* 第一頁 */}
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100
                rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="第一頁"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>

            {/* 上一頁 */}
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100
                rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="上一頁"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* 頁碼 */}
            <div className="flex items-center gap-1 px-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                      currentPage === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* 下一頁 */}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100
                rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="下一頁"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* 最後一頁 */}
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100
                rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="最後一頁"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
