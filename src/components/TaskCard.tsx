import { statusColors, scheduleLabels } from '../lib/types';

interface TaskCardProps {
  taskId: string;
  taskName: string;
  schedule: string;
  lastRun?: string;
  status?: 'success' | 'warning' | 'error';
  nextRun?: string;
  onClick?: () => void;
}

export function TaskCard({ taskId, taskName, schedule, lastRun, status, nextRun, onClick }: TaskCardProps) {
  const colors = status ? statusColors[status] : statusColors.success;
  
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
            {lastRun ? new Date(lastRun).toLocaleString('zh-TW') : '尚未執行'}
          </p>
        </div>
        <div>
          <p className="text-gray-500">下次執行</p>
          <p className="text-gray-800 font-medium">
            {nextRun ? new Date(nextRun).toLocaleDateString('zh-TW') : '-'}
          </p>
        </div>
      </div>
    </div>
  );
}
