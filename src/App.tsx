import { useState, useEffect } from 'react';
import { Header, TaskCard, LogTable, LogDetail, StatsCard } from './components';
import { getMonitorLogs, type MonitorLog } from './lib/firebase';

// 模擬任務資料（實際使用時從 task-runner 取得）
const mockTasks = [
  {
    taskId: 'seo-ai-lecturer',
    taskName: 'AI講師陳彥彤 SEO 監控',
    schedule: 'daily',
    nextRun: '2026-01-25',
    lastRun: '2026-01-24T10:30:00+08:00',
    status: 'success' as const,
  },
];

// 模擬日誌資料（實際使用時從 Firebase 取得）
const mockLogs: MonitorLog[] = [
  {
    id: '1',
    taskId: 'seo-ai-lecturer',
    taskName: 'AI講師陳彥彤 SEO 監控',
    executedAt: '2026-01-24T10:30:00+08:00',
    status: 'success',
    results: {
      siteStatus: 200,
      responseTime: 450,
      keywordRanking: {
        'AI講師': '未收錄',
        'AI講師陳彥彤': '未收錄',
      },
    },
    conclusion: '網站運行正常，Google 尚未收錄，建議提交 Search Console',
    nextActions: [
      '提交 sitemap 到 Google Search Console',
      '在社群媒體分享網站連結',
    ],
  },
];

function App() {
  const [logs, setLogs] = useState<MonitorLog[]>(mockLogs);
  const [selectedLog, setSelectedLog] = useState<MonitorLog | null>(null);
  const [loading, setLoading] = useState(false);

  // 載入日誌
  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      try {
        const fetchedLogs = await getMonitorLogs();
        if (fetchedLogs.length > 0) {
          setLogs(fetchedLogs);
        }
      } catch (error) {
        console.error('Failed to load logs:', error);
        // 使用模擬資料
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  // 計算統計
  const totalTasks = mockTasks.length;
  const successCount = logs.filter(log => log.status === 'success').length;
  const totalLogs = logs.length;
  const successRate = totalLogs > 0 ? Math.round((successCount / totalLogs) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <Header title="監控儀表板" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 統計卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="監控任務"
            value={totalTasks}
            subtitle="目前追蹤中"
            icon="tasks"
            color="blue"
          />
          <StatsCard
            title="成功率"
            value={`${successRate}%`}
            subtitle={`${successCount}/${totalLogs} 次執行成功`}
            icon="success"
            color="green"
          />
          <StatsCard
            title="執行記錄"
            value={totalLogs}
            subtitle="總執行次數"
            icon="logs"
            color="purple"
          />
          <StatsCard
            title="最近執行"
            value={logs.length > 0 ? new Date(logs[0].executedAt).toLocaleDateString('zh-TW') : '-'}
            subtitle={logs.length > 0 ? logs[0].taskName : '尚無記錄'}
            icon="time"
            color="orange"
          />
        </div>

        {/* 任務列表 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">監控任務</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockTasks.map((task) => (
              <TaskCard
                key={task.taskId}
                taskId={task.taskId}
                taskName={task.taskName}
                schedule={task.schedule}
                lastRun={task.lastRun}
                status={task.status}
                nextRun={task.nextRun}
              />
            ))}
          </div>
        </section>

        {/* 執行記錄 */}
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-4">執行記錄</h2>
          {loading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">載入中...</p>
            </div>
          ) : (
            <LogTable logs={logs} onSelectLog={setSelectedLog} />
          )}
        </section>
      </main>

      {/* 日誌詳情 Modal */}
      {selectedLog && (
        <LogDetail log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            Claude Code 監控系統 v1.0.0 | 
            <a 
              href="https://github.com/yanchen184" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 ml-1"
            >
              yanchen184
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
