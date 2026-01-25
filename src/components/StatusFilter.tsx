import { type ScheduledTaskStatus, taskStatusColors } from '../lib/types';

type FilterStatus = ScheduledTaskStatus | 'all';

interface StatusFilterProps {
  currentFilter: FilterStatus;
  onFilterChange: (status: FilterStatus) => void;
  counts: Record<FilterStatus, number>;
}

const filterOptions: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待執行' },
  { value: 'running', label: '執行中' },
  { value: 'completed', label: '已完成' },
  { value: 'failed', label: '失敗' },
  { value: 'failed_retry', label: '重試中' },
];

export function StatusFilter({ currentFilter, onFilterChange, counts }: StatusFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {filterOptions.map((option) => {
        const isActive = currentFilter === option.value;
        const count = counts[option.value] || 0;

        // 取得對應的顏色
        let buttonStyles = '';
        let countStyles = '';

        if (option.value === 'all') {
          buttonStyles = isActive
            ? 'bg-gray-800 text-white border-gray-800'
            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50';
          countStyles = isActive
            ? 'bg-gray-600 text-white'
            : 'bg-gray-100 text-gray-600';
        } else {
          const colors = taskStatusColors[option.value];
          if (isActive) {
            // 當選中時使用深色背景
            switch (option.value) {
              case 'pending':
                buttonStyles = 'bg-gray-700 text-white border-gray-700';
                countStyles = 'bg-gray-500 text-white';
                break;
              case 'running':
                buttonStyles = 'bg-blue-600 text-white border-blue-600';
                countStyles = 'bg-blue-500 text-white';
                break;
              case 'completed':
                buttonStyles = 'bg-green-600 text-white border-green-600';
                countStyles = 'bg-green-500 text-white';
                break;
              case 'failed':
                buttonStyles = 'bg-red-600 text-white border-red-600';
                countStyles = 'bg-red-500 text-white';
                break;
              case 'failed_retry':
                buttonStyles = 'bg-yellow-600 text-white border-yellow-600';
                countStyles = 'bg-yellow-500 text-white';
                break;
            }
          } else {
            buttonStyles = `${colors.bg} ${colors.text} border-transparent hover:border-current`;
            countStyles = `${colors.bg} ${colors.text}`;
          }
        }

        return (
          <button
            key={option.value}
            onClick={() => onFilterChange(option.value)}
            className={`
              inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium
              border transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
              ${buttonStyles}
            `}
          >
            {/* 狀態指示點（running 時帶動畫） */}
            {option.value !== 'all' && (
              <span
                className={`w-2 h-2 mr-2 rounded-full ${
                  isActive ? 'bg-current opacity-75' : taskStatusColors[option.value].dot
                } ${option.value === 'running' ? 'animate-pulse' : ''}`}
              />
            )}
            {option.label}
            {/* 數量標籤 */}
            <span
              className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${countStyles}`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type { FilterStatus };
