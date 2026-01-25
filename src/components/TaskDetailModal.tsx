import { useState } from 'react';
import { type ScheduledTask, type ExecutionRecord, taskStatusColors, taskStatusLabels } from '../lib/types';

interface TaskDetailModalProps {
  task: ScheduledTask | null;
  onClose: () => void;
  onDelete: (taskId: string) => void;
  onUpdate?: (taskId: string, updates: Partial<ScheduledTask>) => void;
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

// 執行歷史項目組件
function ExecutionHistoryItem({ record }: { record: ExecutionRecord }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`border rounded-lg p-3 ${record.goal_achieved ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${record.goal_achieved ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'}`}>
            {record.attempt}
          </span>
          <span className="text-sm font-medium text-gray-700">
            {record.goal_achieved ? '目標達成' : '目標未達成'}
          </span>
          <span className="text-xs text-gray-500">
            {formatDateTime(record.timestamp)}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-2 text-sm">
          <div>
            <span className="font-medium text-gray-600">摘要：</span>
            <span className="text-gray-700">{record.summary}</span>
          </div>
          {record.action_taken && (
            <div>
              <span className="font-medium text-gray-600">修正動作：</span>
              <p className="text-gray-700 mt-1 bg-white p-2 rounded border text-xs font-mono whitespace-pre-wrap">
                {record.action_taken}
              </p>
            </div>
          )}
          {record.output_preview && (
            <div>
              <span className="font-medium text-gray-600">輸出預覽：</span>
              <p className="text-gray-700 mt-1 bg-white p-2 rounded border text-xs font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">
                {record.output_preview}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TaskDetailModal({ task, onClose, onDelete, onUpdate, isDeleting = false }: TaskDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({
    max_retries: task?.max_retries ?? 3,
    retry_delay_minutes: task?.retry_delay_minutes ?? 1,
    timeout_seconds: task?.timeout_seconds ?? 120,
  });
  const [isSaving, setIsSaving] = useState(false);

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

  const handleSave = async () => {
    if (!onUpdate) return;
    setIsSaving(true);
    try {
      await onUpdate(task.id, editValues);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditValues({
      max_retries: task.max_retries ?? 3,
      retry_delay_minutes: task.retry_delay_minutes ?? 1,
      timeout_seconds: task.timeout_seconds ?? 120,
    });
    setIsEditing(false);
  };

  // 確保 execution_history 是陣列
  const executionHistory = Array.isArray(task.execution_history) ? task.execution_history : [];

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

              {/* 執行設定 - 可編輯 */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="text-sm font-semibold text-blue-700">執行設定</h5>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      編輯
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="text-xs text-green-600 hover:text-green-800 flex items-center gap-1 disabled:opacity-50"
                      >
                        {isSaving ? '儲存中...' : '儲存'}
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-xs text-gray-600 hover:text-gray-800"
                      >
                        取消
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">最大重試次數</label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={editValues.max_retries}
                        onChange={(e) => setEditValues({ ...editValues, max_retries: parseInt(e.target.value) || 0 })}
                        className="w-full mt-1 px-2 py-1 text-sm border rounded focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900 mt-1">{task.max_retries ?? 3}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">重試間隔 (分鐘)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={editValues.retry_delay_minutes}
                        onChange={(e) => setEditValues({ ...editValues, retry_delay_minutes: parseInt(e.target.value) || 1 })}
                        className="w-full mt-1 px-2 py-1 text-sm border rounded focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900 mt-1">{task.retry_delay_minutes ?? 1} 分鐘</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">執行逾時 (秒)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="30"
                        max="600"
                        value={editValues.timeout_seconds}
                        onChange={(e) => setEditValues({ ...editValues, timeout_seconds: parseInt(e.target.value) || 120 })}
                        className="w-full mt-1 px-2 py-1 text-sm border rounded focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900 mt-1">{task.timeout_seconds ?? 120} 秒</p>
                    )}
                  </div>
                </div>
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
                    {task.retry_count} / {task.max_retries ?? 3}
                  </p>
                </div>
              </div>

              {/* 執行歷史 */}
              {executionHistory.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">
                    執行歷史 ({executionHistory.length} 次)
                  </h5>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {executionHistory.map((record, index) => (
                      <ExecutionHistoryItem key={index} record={record} />
                    ))}
                  </div>
                </div>
              )}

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
