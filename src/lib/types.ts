// 任務配置類型
export interface TaskConfig {
  id: string;
  name: string;
  description?: string;
  schedule: 'daily' | 'weekly' | 'monthly' | 'once';
  nextRun: string;
  prompt: string;
  completed: boolean;
  lastCompleted: string | null;
}

// Claude Task Scheduler 任務類型
export type ScheduledTaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'failed_retry';

// 執行歷史記錄
export interface ExecutionRecord {
  timestamp: string;
  attempt: number;
  success: boolean;
  goal_achieved: boolean;
  output_preview: string | null;
  summary: string;
  action_taken: string | null;
}

export interface ScheduledTask {
  id: string;
  name: string;
  goal: string;
  prompt: string;
  trigger_time: string;
  status: ScheduledTaskStatus;
  retry_count: number;
  max_retries: number;
  retry_delay_minutes: number;      // 重試間隔（分鐘）
  timeout_seconds: number;          // CLI 執行逾時（秒）
  result_summary: string | null;
  created_at: string;
  last_executed_at: string | null;
  execution_history: ExecutionRecord[];  // 執行歷史
  additional_prompt: string | null;      // 額外提示詞（用戶輸入，下次重試時使用）
  next_task_id: string | null;
  parent_task_id: string | null;
}

// 監控結果類型
export interface MonitorResult {
  siteStatus?: number;
  responseTime?: number;
  keywordRanking?: Record<string, string>;
  [key: string]: unknown;
}

// 狀態顏色映射
export const statusColors = {
  success: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  warning: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    dot: 'bg-yellow-500',
  },
  error: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },
};

// 排程顯示文字
export const scheduleLabels: Record<string, string> = {
  daily: '每日',
  weekly: '每週',
  monthly: '每月',
  once: '一次性',
};

// 任務狀態顯示
export const taskStatusLabels: Record<ScheduledTaskStatus, string> = {
  pending: '待執行',
  running: '執行中',
  completed: '已完成',
  failed: '失敗',
  failed_retry: '重試中',
};

export const taskStatusColors: Record<ScheduledTaskStatus, typeof statusColors.success> = {
  pending: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-200',
    dot: 'bg-gray-500',
  },
  running: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  completed: statusColors.success,
  failed: statusColors.error,
  failed_retry: statusColors.warning,
};
