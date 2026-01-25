import { useState } from 'react';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (task: NewTaskData) => Promise<void>;
}

export interface NewTaskData {
  name: string;
  goal: string;
  prompt: string;
  trigger_time: string;
  max_retries: number;
  retry_delay_minutes: number;
  timeout_seconds: number;
}

// 預設值
const DEFAULT_VALUES: Omit<NewTaskData, 'trigger_time'> = {
  name: '',
  goal: '',
  prompt: '',
  max_retries: 3,
  retry_delay_minutes: 5,
  timeout_seconds: 120,
};

// 快速時間選項
const QUICK_TIME_OPTIONS = [
  { label: '1 分鐘後', minutes: 1 },
  { label: '5 分鐘後', minutes: 5 },
  { label: '30 分鐘後', minutes: 30 },
  { label: '1 小時後', minutes: 60 },
  { label: '24 小時後', minutes: 1440 },
];

export function CreateTaskModal({ isOpen, onClose, onCreate }: CreateTaskModalProps) {
  const [formData, setFormData] = useState<Omit<NewTaskData, 'trigger_time'>>({ ...DEFAULT_VALUES });
  const [triggerMinutes, setTriggerMinutes] = useState(1);
  const [customTime, setCustomTime] = useState('');
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 驗證
    if (!formData.name.trim()) {
      setError('請輸入任務名稱');
      return;
    }
    if (!formData.goal.trim()) {
      setError('請輸入任務目標');
      return;
    }
    if (!formData.prompt.trim()) {
      setError('請輸入執行提示詞');
      return;
    }

    // 計算觸發時間
    let triggerTime: string;
    if (useCustomTime && customTime) {
      triggerTime = new Date(customTime).toISOString();
    } else {
      const now = new Date();
      triggerTime = new Date(now.getTime() + triggerMinutes * 60 * 1000).toISOString();
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        ...formData,
        trigger_time: triggerTime,
      });
      // 重置表單
      setFormData({ ...DEFAULT_VALUES });
      setTriggerMinutes(1);
      setCustomTime('');
      setUseCustomTime(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '建立任務失敗');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setError(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">建立排程任務</h2>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100
                rounded-lg transition-colors disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* 錯誤訊息 */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700">
                {error}
              </div>
            )}

            {/* 任務名稱 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                任務名稱 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="例如：SEO 監控 - AI 講師網站"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                  focus:ring-2 focus:ring-primary-300 focus:border-primary-300
                  placeholder:text-gray-400"
              />
            </div>

            {/* 任務目標 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                任務目標 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                placeholder="例如：確認網站可被 Google 搜尋到"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                  focus:ring-2 focus:ring-primary-300 focus:border-primary-300
                  placeholder:text-gray-400"
              />
              <p className="mt-1 text-xs text-gray-500">
                目標用於驗證任務是否成功完成
              </p>
            </div>

            {/* 執行提示詞 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                執行提示詞 <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={formData.prompt}
                onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                placeholder="輸入給 Claude Code 執行的提示詞...&#10;&#10;例如：&#10;1. 使用 WebFetch 檢查 https://example.com&#10;2. 確認狀態碼 200&#10;3. 檢查頁面內容是否包含特定關鍵字"
                rows={6}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                  focus:ring-2 focus:ring-primary-300 focus:border-primary-300
                  placeholder:text-gray-400 resize-none"
              />
            </div>

            {/* 觸發時間 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                觸發時間
              </label>

              {/* 快速選項 */}
              <div className="flex flex-wrap gap-2 mb-3">
                {QUICK_TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.minutes}
                    type="button"
                    onClick={() => {
                      setTriggerMinutes(opt.minutes);
                      setUseCustomTime(false);
                    }}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                      !useCustomTime && triggerMinutes === opt.minutes
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-primary-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setUseCustomTime(true)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    useCustomTime
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-primary-300'
                  }`}
                >
                  自訂時間
                </button>
              </div>

              {/* 自訂時間輸入 */}
              {useCustomTime && (
                <input
                  type="datetime-local"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                    focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                />
              )}
            </div>

            {/* 進階設定 */}
            <details className="group">
              <summary className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-900">
                <svg className="w-4 h-4 transition-transform group-open:rotate-90"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 5l7 7-7 7" />
                </svg>
                進階設定
              </summary>

              <div className="mt-4 grid grid-cols-3 gap-4">
                {/* 最大重試次數 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    最大重試次數
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={formData.max_retries}
                    onChange={(e) => setFormData({ ...formData, max_retries: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg
                      focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                  />
                </div>

                {/* 重試間隔 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    重試間隔（分鐘）
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    value={formData.retry_delay_minutes}
                    onChange={(e) => setFormData({ ...formData, retry_delay_minutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg
                      focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                  />
                </div>

                {/* 執行逾時 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    執行逾時（秒）
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={600}
                    value={formData.timeout_seconds}
                    onChange={(e) => setFormData({ ...formData, timeout_seconds: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg
                      focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                  />
                </div>
              </div>
            </details>

            {/* 按鈕 */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white
                  border border-gray-300 rounded-lg hover:bg-gray-50
                  disabled:opacity-50 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600
                  rounded-lg hover:bg-primary-700 disabled:opacity-50
                  transition-colors flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    建立中...
                  </>
                ) : (
                  '建立任務'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
