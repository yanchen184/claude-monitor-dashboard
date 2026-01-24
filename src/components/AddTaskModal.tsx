import { useState, useEffect, useCallback } from 'react';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: TaskFormData) => Promise<void>;
}

export interface TaskFormData {
  id: string;
  name: string;
  goal: string;  // 任務目標，用於判斷任務是否達成
  schedule: 'once' | 'daily' | 'weekly' | 'monthly';
  nextRun: string;
  prompt: string;
}

// 將中文名稱轉換為 kebab-case ID
function generateIdFromName(name: string): string {
  // 移除特殊字符，保留中文、英文、數字
  const cleaned = name.trim().toLowerCase();

  // 常見中文詞彙對應
  const chineseToEnglish: Record<string, string> = {
    '監控': 'monitor',
    '任務': 'task',
    '測試': 'test',
    '檢查': 'check',
    '更新': 'update',
    '同步': 'sync',
    '備份': 'backup',
    '報告': 'report',
    '分析': 'analysis',
    '每日': 'daily',
    '每週': 'weekly',
    '每月': 'monthly',
  };

  let result = cleaned;

  // 替換已知的中文詞彙
  for (const [chinese, english] of Object.entries(chineseToEnglish)) {
    result = result.replace(new RegExp(chinese, 'g'), english);
  }

  // 移除剩餘的中文字符，用空格替代
  result = result.replace(/[\u4e00-\u9fa5]/g, ' ');

  // 移除特殊字符
  result = result.replace(/[^\w\s-]/g, '');

  // 將空格轉換為短橫線
  result = result.replace(/\s+/g, '-');

  // 移除連續的短橫線
  result = result.replace(/-+/g, '-');

  // 移除開頭和結尾的短橫線
  result = result.replace(/^-|-$/g, '');

  // 如果結果為空，生成一個基於時間戳的 ID
  if (!result) {
    result = `task-${Date.now()}`;
  }

  return result;
}

// 取得當前時間的 ISO 字串（本地時區）
function getLocalISOString(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localTime = new Date(now.getTime() - offset * 60 * 1000);
  return localTime.toISOString().slice(0, 16);
}

export function AddTaskModal({ isOpen, onClose, onSubmit }: AddTaskModalProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [id, setId] = useState('');
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [schedule, setSchedule] = useState<TaskFormData['schedule']>('daily');
  const [nextRun, setNextRun] = useState(getLocalISOString());
  const [prompt, setPrompt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 表單驗證錯誤
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 當名稱改變時，自動生成 ID（如果尚未手動編輯）
  useEffect(() => {
    if (!idManuallyEdited && name) {
      setId(generateIdFromName(name));
    }
  }, [name, idManuallyEdited]);

  // 重置表單
  const resetForm = useCallback(() => {
    setName('');
    setGoal('');
    setId('');
    setIdManuallyEdited(false);
    setSchedule('daily');
    setNextRun(getLocalISOString());
    setPrompt('');
    setErrors({});
    setIsSubmitting(false);
  }, []);

  // 關閉 Modal 時重置表單
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  // 驗證表單
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = '請輸入任務名稱';
    }

    if (!goal.trim()) {
      newErrors.goal = '請輸入任務目標';
    }

    if (!id.trim()) {
      newErrors.id = '請輸入任務 ID';
    } else if (!/^[a-z0-9-]+$/.test(id)) {
      newErrors.id = 'ID 只能包含小寫英文、數字和短橫線';
    }

    if (!nextRun) {
      newErrors.nextRun = '請選擇執行時間';
    }

    if (!prompt.trim()) {
      newErrors.prompt = '請輸入提示詞';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表單
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        id: id.trim(),
        name: name.trim(),
        goal: goal.trim(),
        schedule,
        nextRun: new Date(nextRun).toISOString(),
        prompt: prompt.trim(),
      });
      onClose();
    } catch (error) {
      console.error('Failed to add task:', error);
      setErrors({ submit: '新增任務失敗，請稍後再試' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 處理 ID 輸入
  const handleIdChange = (value: string) => {
    setIdManuallyEdited(true);
    // 只允許小寫英文、數字和短橫線
    const sanitized = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setId(sanitized);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative transform overflow-hidden rounded-xl bg-white shadow-xl transition-all w-full max-w-lg">
          {/* Header */}
          <div className="bg-white px-6 pt-6 pb-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-primary-100">
                  <svg className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="ml-4 text-lg font-semibold text-gray-900">新增監控任務</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="px-6 py-5 space-y-5">
              {/* 任務名稱 */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  任務名稱 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：SEO 監控"
                  className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              {/* 任務目標 */}
              <div>
                <label htmlFor="goal" className="block text-sm font-medium text-gray-700 mb-1">
                  任務目標 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="例如：Google 搜尋排名進入前 10"
                  className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.goal ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.goal && (
                  <p className="mt-1 text-sm text-red-600">{errors.goal}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  用於判斷任務是否達成，決定是否需要再安排下次執行
                </p>
              </div>

              {/* 任務 ID */}
              <div>
                <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
                  任務 ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="id"
                  value={id}
                  onChange={(e) => handleIdChange(e.target.value)}
                  placeholder="自動生成或手動輸入"
                  className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.id && (
                  <p className="mt-1 text-sm text-red-600">{errors.id}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  只能包含小寫英文、數字和短橫線
                </p>
              </div>

              {/* 排程週期 */}
              <div>
                <label htmlFor="schedule" className="block text-sm font-medium text-gray-700 mb-1">
                  排程週期
                </label>
                <select
                  id="schedule"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value as TaskFormData['schedule'])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                >
                  <option value="once">一次性</option>
                  <option value="daily">每日</option>
                  <option value="weekly">每週</option>
                  <option value="monthly">每月</option>
                </select>
              </div>

              {/* 下次執行時間 */}
              <div>
                <label htmlFor="nextRun" className="block text-sm font-medium text-gray-700 mb-1">
                  下次執行時間 <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  id="nextRun"
                  value={nextRun}
                  onChange={(e) => setNextRun(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.nextRun ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.nextRun && (
                  <p className="mt-1 text-sm text-red-600">{errors.nextRun}</p>
                )}
              </div>

              {/* 提示詞 */}
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-1">
                  提示詞 <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="告訴 Claude Code 要執行什麼任務..."
                  rows={5}
                  className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none ${
                    errors.prompt ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.prompt && (
                  <p className="mt-1 text-sm text-red-600">{errors.prompt}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  描述 Claude Code 應執行的監控任務內容
                </p>
              </div>

              {/* 提交錯誤訊息 */}
              {errors.submit && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{errors.submit}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isSubmitting && (
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                新增任務
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
