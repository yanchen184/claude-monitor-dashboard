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
