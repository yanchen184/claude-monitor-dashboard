import { type MonitorLog } from '../lib/firebase';
import { statusColors } from '../lib/types';

interface LogDetailProps {
  log: MonitorLog;
  onClose: () => void;
}

export function LogDetail({ log, onClose }: LogDetailProps) {
  const colors = statusColors[log.status];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className={`p-6 ${colors.bg} rounded-t-2xl`}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{log.taskName}</h2>
              <p className="text-sm text-gray-600 mt-1">{log.taskId}</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="flex items-center space-x-4 mt-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
              <span className={`w-2 h-2 mr-2 rounded-full ${colors.dot}`}></span>
              {log.status === 'success' ? '執行成功' : log.status === 'warning' ? '執行警告' : '執行錯誤'}
            </span>
            <span className="text-sm text-gray-600">
              {new Date(log.executedAt).toLocaleString('zh-TW')}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* 結論 */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">執行結論</h3>
            <p className="text-gray-800 bg-gray-50 rounded-lg p-4">{log.conclusion}</p>
          </div>

          {/* 執行結果 */}
          {log.results && Object.keys(log.results).length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">執行結果</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(log.results, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* 後續行動 */}
          {log.nextActions && log.nextActions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">建議行動</h3>
              <ul className="space-y-2">
                {log.nextActions.map((action, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4">
          <button
            onClick={onClose}
            className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-lg transition-colors"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
