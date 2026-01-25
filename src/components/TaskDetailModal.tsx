import { type ScheduledTask, taskStatusColors, taskStatusLabels } from '../lib/types';

interface TaskDetailModalProps {
  task: ScheduledTask | null;
  onClose: () => void;
  onDelete: (taskId: string) => void;
  isDeleting?: boolean;
}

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
    second: '2-digit',
    hour12: false
  });
};

export function TaskDetailModal({ task, onClose, onDelete, isDeleting = false }: TaskDetailModalProps) {
  if (!task) return null;

  const colors = taskStatusColors[task.status];
  const statusLabel = taskStatusLabels[task.status];

  const handleDelete = () => {
    onDelete(task.id);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative transform overflow-hidden rounded-xl bg-white shadow-xl transition-all w-full max-w-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">任務詳情</h3>
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white transition-colors"
                aria-label="關閉"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
            {/* 基本資訊 */}
            <div className="space-y-4">
              {/* 任務名稱與狀態 */}
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{task.name}</h4>
                  <p className="text-sm text-gray-500 mt-1">ID: {task.id}</p>
                </div>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text}`}>
                  <span
                    className={`w-2.5 h-2.5 mr-2 rounded-full ${colors.dot} ${task.status === 'running' ? 'animate-pulse' : ''}`}
                  />
                  {statusLabel}
                </span>
              </div>

              {/* 目標 */}
              <div className="bg-primary-50 border border-primary-100 rounded-lg p-4">
                <h5 className="text-sm font-semibold text-primary-700 mb-2">任務目標</h5>
                <p className="text-gray-700">{task.goal || '-'}</p>
              </div>

              {/* 時間資訊 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-xs font-medium text-gray-500 uppercase">觸發時間</h5>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {formatDateTime(task.trigger_time)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-xs font-medium text-gray-500 uppercase">最後執行</h5>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {formatDateTime(task.last_executed_at)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-xs font-medium text-gray-500 uppercase">建立時間</h5>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {formatDateTime(task.created_at)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-xs font-medium text-gray-500 uppercase">重試次數</h5>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {task.retry_count} / {task.max_retries}
                  </p>
                </div>
              </div>

              {/* 關聯任務 */}
              {(task.parent_task_id || task.next_task_id) && (
                <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-yellow-700 mb-2">關聯任務</h5>
                  <div className="space-y-1 text-sm">
                    {task.parent_task_id && (
                      <p className="text-gray-700">
                        <span className="text-gray-500">父任務：</span> {task.parent_task_id}
                      </p>
                    )}
                    {task.next_task_id && (
                      <p className="text-gray-700">
                        <span className="text-gray-500">下一任務：</span> {task.next_task_id}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Prompt */}
              <div>
                <h5 className="text-sm font-semibold text-gray-700 mb-2">Prompt</h5>
                <div className="bg-gray-900 rounded-lg p-4 max-h-48 overflow-y-auto">
                  <pre className="text-sm text-gray-100 whitespace-pre-wrap font-mono">
                    {task.prompt || '-'}
                  </pre>
                </div>
              </div>

              {/* 結果摘要 */}
              {task.result_summary && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">執行結果</h5>
                  <div className={`rounded-lg p-4 ${task.status === 'completed' ? 'bg-green-50 border border-green-100' : task.status === 'failed' || task.status === 'failed_retry' ? 'bg-red-50 border border-red-100' : 'bg-gray-50 border border-gray-100'}`}>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {task.result_summary}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 flex justify-between">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isDeleting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  刪除中...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  刪除任務
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
            >
              關閉
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
