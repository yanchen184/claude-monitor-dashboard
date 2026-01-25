interface StepCardProps {
  stepNumber: number;
  title: string;
  description: string[];
  icon: React.ReactNode;
  gradient: string;
  isLast?: boolean;
}

function StepCard({ stepNumber, title, description, icon, gradient, isLast = false }: StepCardProps) {
  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <div className={`relative w-full max-w-sm bg-gradient-to-br ${gradient} rounded-2xl shadow-lg p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}>
        {/* Step Number Badge */}
        <div className="absolute -top-3 -left-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center font-bold text-lg text-gray-700">
          {stepNumber}
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-white/30 rounded-xl flex items-center justify-center backdrop-blur-sm">
            {icon}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white text-center mb-3">{title}</h3>

        {/* Description */}
        <ul className="space-y-2">
          {description.map((item, index) => (
            <li key={index} className="text-white/90 text-sm flex items-start gap-2">
              <span className="text-white/70 mt-0.5">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Arrow */}
      {!isLast && (
        <div className="flex flex-col items-center my-4">
          <div className="w-0.5 h-8 bg-gradient-to-b from-gray-300 to-gray-400"></div>
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

function RetryBranch() {
  return (
    <div className="flex flex-col items-center w-full max-w-2xl">
      {/* Decision Diamond */}
      <div className="relative">
        <div className="w-48 h-48 bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl shadow-xl transform rotate-45 flex items-center justify-center">
          <div className="transform -rotate-45 text-center p-4">
            <svg className="w-10 h-10 text-white mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-white font-bold text-sm">目標達成？</p>
          </div>
        </div>
        <div className="absolute -top-3 -left-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center font-bold text-lg text-gray-700 z-10">
          5
        </div>
      </div>

      {/* Branch Arrows */}
      <div className="flex w-full justify-center items-start gap-8 mt-8">
        {/* Success Branch */}
        <div className="flex flex-col items-center flex-1">
          <div className="flex flex-col items-center mb-4">
            <div className="w-0.5 h-8 bg-green-400"></div>
            <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </div>
          <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl shadow-lg p-5 text-center transform transition-all duration-300 hover:scale-105 w-full max-w-xs">
            <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h4 className="text-white font-bold text-lg mb-2">任務完成</h4>
            <p className="text-white/90 text-sm">狀態更新為 completed</p>
            <p className="text-white/70 text-xs mt-2">發送 Discord 成功通知</p>
          </div>
        </div>

        {/* Retry Branch */}
        <div className="flex flex-col items-center flex-1">
          <div className="flex flex-col items-center mb-4">
            <div className="w-0.5 h-8 bg-blue-400"></div>
            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </div>
          <div className="bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl shadow-lg p-5 text-center transform transition-all duration-300 hover:scale-105 w-full max-w-xs">
            <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h4 className="text-white font-bold text-lg mb-2">自動重試</h4>
            <p className="text-white/90 text-sm">5 分鐘後重新執行</p>
            <p className="text-white/70 text-xs mt-2">最多重試 3 次</p>
          </div>
        </div>

        {/* Failed Branch */}
        <div className="flex flex-col items-center flex-1">
          <div className="flex flex-col items-center mb-4">
            <div className="w-0.5 h-8 bg-red-400"></div>
            <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </div>
          <div className="bg-gradient-to-br from-red-400 to-rose-500 rounded-2xl shadow-lg p-5 text-center transform transition-all duration-300 hover:scale-105 w-full max-w-xs">
            <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h4 className="text-white font-bold text-lg mb-2">任務失敗</h4>
            <p className="text-white/90 text-sm">已達最大重試次數</p>
            <p className="text-white/70 text-xs mt-2">發送 Discord 失敗通知</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkflowDiagram() {
  const steps = [
    {
      stepNumber: 1,
      title: 'API 建立排程任務',
      description: [
        'POST /tasks 建立新任務',
        '指定 trigger_time 觸發時間',
        '設定任務目標 (goal) 用於驗證',
        '任務存入 Firebase Realtime DB',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ),
      gradient: 'from-violet-500 to-purple-600',
    },
    {
      stepNumber: 2,
      title: '輪詢服務檢查到期任務',
      description: [
        '每 60 秒檢查 Firebase',
        '篩選 status=pending 且 trigger_time 已到期',
        '將任務交給執行器處理',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      gradient: 'from-cyan-500 to-blue-600',
    },
    {
      stepNumber: 3,
      title: 'Claude Code CLI 執行',
      description: [
        '呼叫 claude --print -p "prompt"',
        '使用 --dangerously-skip-permissions',
        '執行任務提示詞內容',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      gradient: 'from-teal-500 to-emerald-600',
    },
    {
      stepNumber: 4,
      title: '驗證目標達成',
      description: [
        '根據 goal 欄位驗證執行結果',
        'Claude 回傳 JSON 驗證結果',
        '判斷 goal_achieved: true/false',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      gradient: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <div className="py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          FastAPI + Claude Code CLI
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">系統執行流程</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          後端服務透過 FastAPI 提供 RESTful API，輪詢服務每 60 秒檢查到期任務，
          自動呼叫 Claude Code CLI 執行，並根據目標驗證結果決定後續動作。
        </p>
      </div>

      {/* Architecture Overview */}
      <div className="max-w-4xl mx-auto mb-12 px-4">
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-6 text-white font-mono text-sm overflow-x-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-2 text-gray-400">system-architecture.txt</span>
          </div>
          <pre className="text-green-400 whitespace-pre">
{`┌─────────────────────────────────────────────────────────────────┐
│                    Claude Task Scheduler                        │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   FastAPI    │    │   Polling    │    │   Discord    │      │
│  │   Server     │    │   Service    │    │   Notifier   │      │
│  │  (Port 8100) │    │  (60s loop)  │    │  (Webhook)   │      │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘      │
│         └─────────┬─────────┴─────────┬─────────┘              │
│           ┌───────▼───────┐   ┌───────▼───────┐                │
│           │   Firebase    │   │  Claude Code  │                │
│           │   Realtime DB │   │     CLI       │                │
│           └───────────────┘   └───────────────┘                │
└─────────────────────────────────────────────────────────────────┘`}
          </pre>
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="flex flex-col items-center space-y-0 px-4">
        {steps.map((step, index) => (
          <StepCard
            key={step.stepNumber}
            stepNumber={step.stepNumber}
            title={step.title}
            description={step.description}
            icon={step.icon}
            gradient={step.gradient}
            isLast={index === steps.length - 1}
          />
        ))}

        {/* Arrow before branch */}
        <div className="flex flex-col items-center my-4">
          <div className="w-0.5 h-8 bg-gradient-to-b from-gray-300 to-gray-400"></div>
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
          </svg>
        </div>

        {/* Retry Branch */}
        <RetryBranch />
      </div>

      {/* API Reference */}
      <div className="mt-16 max-w-4xl mx-auto px-4">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">API 端點</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">POST</span>
              <code className="text-gray-700">/tasks</code>
            </div>
            <p className="text-gray-600 text-sm">建立新的排程任務</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">GET</span>
              <code className="text-gray-700">/tasks</code>
            </div>
            <p className="text-gray-600 text-sm">取得所有任務列表</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-bold">PATCH</span>
              <code className="text-gray-700">/tasks/{'{id}'}</code>
            </div>
            <p className="text-gray-600 text-sm">更新任務資訊</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-bold">DELETE</span>
              <code className="text-gray-700">/tasks/{'{id}'}</code>
            </div>
            <p className="text-gray-600 text-sm">刪除指定任務</p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mt-12 max-w-4xl mx-auto px-4">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 md:p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">系統特點</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">快速執行</h4>
                <p className="text-sm text-gray-600">使用 --print 模式，跳過 Electron UI 啟動</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">智慧重試</h4>
                <p className="text-sm text-gray-600">目標未達成自動重試，最多 3 次，間隔 5 分鐘</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">目標驗證</h4>
                <p className="text-sm text-gray-600">自動驗證任務目標是否達成</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">即時通知</h4>
                <p className="text-sm text-gray-600">執行結果即時推送到 Discord Webhook</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-8 flex flex-wrap justify-center gap-3 px-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-violet-500 to-purple-600"></div>
          <span className="text-sm text-gray-600">API 操作</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <span className="text-sm text-gray-600">輪詢服務</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-teal-500 to-emerald-600"></div>
          <span className="text-sm text-gray-600">Claude 執行</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-pink-500 to-rose-600"></div>
          <span className="text-sm text-gray-600">驗證結果</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500"></div>
          <span className="text-sm text-gray-600">決策分支</span>
        </div>
      </div>
    </div>
  );
}
