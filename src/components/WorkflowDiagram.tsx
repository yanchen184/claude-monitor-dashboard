interface StepCardProps {
  stepNumber: number;
  title: string;
  description: string[];
  icon: React.ReactNode;
  gradient: string;
  isLast?: boolean;
  isBranch?: boolean;
}

function StepCard({ stepNumber, title, description, icon, gradient, isLast = false, isBranch = false }: StepCardProps) {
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
              <span className="text-white/70 mt-0.5">-</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Arrow */}
      {!isLast && !isBranch && (
        <div className="hidden md:flex flex-col items-center my-4">
          <div className="w-0.5 h-8 bg-gray-300"></div>
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
          </svg>
        </div>
      )}

      {/* Mobile Arrow */}
      {!isLast && !isBranch && (
        <div className="flex md:hidden flex-col items-center my-4">
          <div className="w-0.5 h-8 bg-gray-300"></div>
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

function BranchStep() {
  return (
    <div className="flex flex-col items-center w-full">
      {/* Decision Card */}
      <div className="relative w-full max-w-sm bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
        {/* Step Number Badge */}
        <div className="absolute -top-3 -left-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center font-bold text-lg text-gray-700">
          5
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-white/30 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white text-center mb-3">判斷：任務完成了嗎？</h3>

        {/* Description */}
        <p className="text-white/90 text-sm text-center">
          根據執行結果判斷是否需要繼續監控
        </p>
      </div>

      {/* Branch Arrows */}
      <div className="flex flex-col md:flex-row w-full justify-center items-center md:items-start gap-4 md:gap-8 mt-6">
        {/* Yes Branch */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-0.5 bg-green-400 hidden md:block"></div>
            <div className="hidden md:block w-0.5 h-8 bg-green-400"></div>
            <svg className="w-5 h-5 text-green-500 md:hidden" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </div>
          <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg p-4 text-center transform transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-center gap-2 mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-white font-bold">是</span>
            </div>
            <p className="text-white/90 text-sm">任務結束</p>
            <p className="text-white/70 text-xs mt-1">監控目標已達成</p>
          </div>
        </div>

        {/* No Branch */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-0.5 bg-blue-400 hidden md:block"></div>
            <div className="hidden md:block w-0.5 h-8 bg-blue-400"></div>
            <svg className="w-5 h-5 text-blue-500 md:hidden" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
            </svg>
          </div>
          <div className="bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl shadow-lg p-4 text-center transform transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-center gap-2 mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="text-white font-bold">否</span>
            </div>
            <p className="text-white/90 text-sm">建立新監控任務</p>
            <p className="text-white/70 text-xs mt-1">回到步驟 2 繼續</p>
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
      title: '用戶請求建立監控任務',
      description: [
        '執行時間（分鐘級精度）',
        '提示詞內容',
        '寫入 task-runner 任務檔案',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      gradient: 'from-violet-500 to-purple-600',
    },
    {
      stepNumber: 2,
      title: '本地 Server 自動呼叫 Claude Code',
      description: [
        '每分鐘檢查到期任務',
        '時間到時執行：claude "提示詞內容"',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      ),
      gradient: 'from-cyan-500 to-blue-600',
    },
    {
      stepNumber: 3,
      title: 'Claude Code 執行任務',
      description: [
        '依照提示詞執行操作',
        '使用各種工具完成任務',
        '分析執行結果',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      gradient: 'from-teal-500 to-emerald-600',
    },
    {
      stepNumber: 4,
      title: '記錄結果 + Discord 通知',
      description: [
        '寫入 Firebase 資料庫',
        '發送 Discord 通知',
        '更新監控儀表板',
      ],
      icon: (
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      gradient: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <div className="py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">完整自動化監控循環</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Claude Code 監控系統通過以下流程實現全自動化的任務監控與通知。
          整個過程無需人工介入，系統會自動判斷任務是否完成並決定後續行動。
        </p>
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
          <div className="w-0.5 h-8 bg-gray-300"></div>
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
          </svg>
        </div>

        {/* Branch Step */}
        <BranchStep />
      </div>

      {/* Legend */}
      <div className="mt-12 flex flex-wrap justify-center gap-4 px-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-violet-500 to-purple-600"></div>
          <span className="text-sm text-gray-600">用戶操作</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <span className="text-sm text-gray-600">系統自動</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-teal-500 to-emerald-600"></div>
          <span className="text-sm text-gray-600">Claude 執行</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-pink-500 to-rose-600"></div>
          <span className="text-sm text-gray-600">通知記錄</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500"></div>
          <span className="text-sm text-gray-600">判斷決策</span>
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-12 max-w-4xl mx-auto px-4">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 md:p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">系統特點</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">分鐘級精度</h4>
                <p className="text-sm text-gray-600">支援精確到分鐘的任務排程</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">自動循環</h4>
                <p className="text-sm text-gray-600">未完成任務自動建立下次監控</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">即時通知</h4>
                <p className="text-sm text-gray-600">執行結果即時推送到 Discord</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">歷史記錄</h4>
                <p className="text-sm text-gray-600">所有執行記錄保存在 Firebase</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
