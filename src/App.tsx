import { useState, useEffect } from 'react';
import { Header, TaskCard, LogTable, LogDetail, StatsCard, WorkflowDiagram } from './components';
import {
  getMonitorLogs,
  writeMonitorLog,
  subscribeToTasks,
  type MonitorLog,
  type MonitorTask
} from './lib/firebase';

// 模擬任務資料（實際使用時從 task-runner 取得）
const fallbackTasks = [
  {
    taskId: 'seo-ai-lecturer',
    taskName: 'AI講師陳彥彤 SEO 監控',
    schedule: 'daily',
    nextRun: '2026-01-25T08:00:00+08:00',
    lastRun: '2026-01-24T10:30:00+08:00',
    status: 'success' as const,
    prompt: `AI講師陳彥彤 SEO 監控:
- 請幫我監控 AI講師陳彥彤 網站的 SEO 狀態
- 1. 檢查網站是否正常運作 (https://yanchen184.github.io/ai-lecturer-bob/)
- 2. 使用 Google 搜尋 "AI講師陳彥彤" 查看排名
- 3. 確認 Google Search Console 索引狀態
- 4. 將結果記錄到 Firebase 監控系統`,
  },
  {
    taskId: 'seo-java-concurrency',
    taskName: 'Java 高併發完全指南 SEO 監控',
    schedule: 'weekly',
    nextRun: '2026-01-31T09:00:00+08:00',
    lastRun: '2026-01-24T11:50:00+08:00',
    status: 'success' as const,
    prompt: `Java 高併發完全指南 SEO 監控:
- 請幫我監控 Java 高併發完全指南 網站的 SEO 狀態
- 1. 檢查網站是否正常運作 (https://yanchen184.github.io/java-concurrency-guide/)
- 2. 使用 Google 搜尋 "Java 高併發" 查看排名
- 3. 確認 Google Search Console 索引狀態
- 4. 分析競爭對手排名情況
- 5. 將結果記錄到 Firebase 監控系統`,
  },
];

// 將 Firebase MonitorTask 轉換為 TaskCard props
function convertTaskToCardProps(task: MonitorTask) {
  // 映射狀態：executing -> warning, completed -> success, pending -> undefined
  const getStatus = (): 'success' | 'warning' | 'error' | undefined => {
    if (task.executing) return 'warning';
    if (task.completed) return 'success';
    return undefined;
  };

  return {
    taskId: task.id,
    taskName: task.name,
    schedule: task.schedule,
    lastRun: task.lastCompleted || '',
    status: getStatus(),
    nextRun: task.nextRun,
    prompt: task.prompt,
  };
}

// 模擬日誌資料（實際使用時從 Firebase 取得）
const fallbackLogs: MonitorLog[] = [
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
  {
    id: '2',
    taskId: 'seo-java-concurrency',
    taskName: 'Java 高併發完全指南 SEO 監控',
    executedAt: '2026-01-24T11:50:00+08:00',
    status: 'success',
    results: {
      siteStatus: 200,
      responseTime: 380,
      keywordRanking: {
        'Java 高併發': '未收錄',
        'Java 併發指南': '未收錄',
      },
    },
    conclusion: '網站運行正常，SEO 優化進行中',
    nextActions: [
      '增加反向連結',
      '優化頁面載入速度',
    ],
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'workflow'>('dashboard');
  const [logs, setLogs] = useState<MonitorLog[]>(fallbackLogs);
  const [selectedLog, setSelectedLog] = useState<MonitorLog | null>(null);
  const [loading, setLoading] = useState(false);
  const [discordTestLoading, setDiscordTestLoading] = useState(false);
  const [discordTestResult, setDiscordTestResult] = useState<{success: boolean; message: string} | null>(null);

  // Firebase 任務狀態
  const [tasks, setTasks] = useState<MonitorTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  // 訂閱 Firebase 任務更新
  useEffect(() => {
    setTasksLoading(true);
    const unsubscribe = subscribeToTasks((firebaseTasks) => {
      setTasks(firebaseTasks);
      setTasksLoading(false);
    });

    // 清理函數
    return () => {
      unsubscribe();
    };
  }, []);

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

  // Discord 測試處理器
  const handleTestDiscord = async () => {
    setDiscordTestLoading(true);
    setDiscordTestResult(null);

    try {
      const testLog = {
        taskId: 'discord-test',
        taskName: 'Discord 連線測試',
        executedAt: new Date().toISOString(),
        status: 'success' as const,
        results: { test: true, timestamp: Date.now() },
        conclusion: '這是一則來自監控儀表板的測試通知',
        nextActions: ['確認 Discord 頻道是否收到通知']
      };

      await writeMonitorLog(testLog);
      setDiscordTestResult({ success: true, message: '測試通知已發送！請檢查 Discord 頻道。' });
    } catch (error) {
      setDiscordTestResult({ success: false, message: '發送失敗：' + (error as Error).message });
    } finally {
      setDiscordTestLoading(false);
    }
  };

  // 計算統計 - 優先使用 Firebase 任務
  const displayTasks = tasks.length > 0 ? tasks : [];
  const totalTasks = displayTasks.length > 0 ? displayTasks.length : fallbackTasks.length;
  const successCount = logs.filter(log => log.status === 'success').length;
  const totalLogs = logs.length;
  const successRate = totalLogs > 0 ? Math.round((successCount / totalLogs) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <Header title="監控儀表板" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab 導航 */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'dashboard' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            監控儀表板
          </button>
          <button
            onClick={() => setActiveTab('workflow')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'workflow' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            流程說明
          </button>
        </div>

        {/* 根據 activeTab 顯示不同內容 */}
        {activeTab === 'dashboard' ? (
          <>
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

        {/* Discord 測試區塊 */}
        <section className="mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Discord 通知測試</h3>
                <p className="text-sm text-gray-500 mt-1">測試 Discord Bot 是否正常運作</p>
              </div>
              <button
                onClick={handleTestDiscord}
                disabled={discordTestLoading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {discordTestLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    發送中...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
                    </svg>
                    發送測試通知
                  </>
                )}
              </button>
            </div>
            {discordTestResult && (
              <div className={`mt-4 p-3 rounded-lg ${discordTestResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                {discordTestResult.message}
              </div>
            )}
          </div>
        </section>

        {/* 任務列表 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            監控任務
            {tasks.length > 0 && (
              <span className="ml-2 text-sm font-normal text-green-600">(Firebase 即時同步)</span>
            )}
          </h2>
          {tasksLoading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">載入任務中...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.length > 0 ? (
                // 使用 Firebase 任務
                tasks.map((task) => {
                  const cardProps = convertTaskToCardProps(task);
                  return (
                    <TaskCard
                      key={cardProps.taskId}
                      {...cardProps}
                    />
                  );
                })
              ) : (
                // 使用備用任務
                fallbackTasks.map((task) => (
                  <TaskCard
                    key={task.taskId}
                    taskId={task.taskId}
                    taskName={task.taskName}
                    schedule={task.schedule}
                    lastRun={task.lastRun}
                    status={task.status}
                    nextRun={task.nextRun}
                    prompt={task.prompt}
                  />
                ))
              )}
            </div>
          )}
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
          </>
        ) : (
          <WorkflowDiagram />
        )}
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
