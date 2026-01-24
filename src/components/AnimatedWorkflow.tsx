import { useEffect, useRef } from 'react';

// 節點數據
const nodes = [
  {
    id: 1,
    title: '用戶請求',
    subtitle: '建立監控任務',
    icon: 'user',
    color: '#8B5CF6', // violet
    glowColor: 'rgba(139, 92, 246, 0.5)',
  },
  {
    id: 2,
    title: '本地 Server',
    subtitle: '自動呼叫 Claude',
    icon: 'server',
    color: '#06B6D4', // cyan
    glowColor: 'rgba(6, 182, 212, 0.5)',
  },
  {
    id: 3,
    title: 'Claude Code',
    subtitle: '執行監控任務',
    icon: 'robot',
    color: '#10B981', // emerald
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  {
    id: 4,
    title: '記錄 + 通知',
    subtitle: 'Firebase & Discord',
    icon: 'bell',
    color: '#EC4899', // pink
    glowColor: 'rgba(236, 72, 153, 0.5)',
  },
  {
    id: 5,
    title: '判斷結果',
    subtitle: '任務完成？',
    icon: 'question',
    color: '#F59E0B', // amber
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
];

// 圖標組件
function NodeIcon({ type, className }: { type: string; className?: string }) {
  const iconClass = `w-8 h-8 ${className || 'text-white'}`;

  switch (type) {
    case 'user':
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
    case 'server':
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      );
    case 'robot':
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case 'bell':
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      );
    case 'question':
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    default:
      return null;
  }
}

// 流動粒子 Canvas
function FlowingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 設定 canvas 尺寸
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    // 粒子類
    class Particle {
      x: number;
      y: number;
      speed: number;
      progress: number;
      pathIndex: number;
      size: number;
      opacity: number;

      constructor(pathIndex: number) {
        this.pathIndex = pathIndex;
        this.progress = Math.random();
        this.speed = 0.002 + Math.random() * 0.003;
        this.size = 2 + Math.random() * 3;
        this.opacity = 0.5 + Math.random() * 0.5;
        this.x = 0;
        this.y = 0;
      }

      update(paths: { start: { x: number; y: number }; end: { x: number; y: number }; color: string }[]) {
        this.progress += this.speed;
        if (this.progress >= 1) {
          this.progress = 0;
        }

        const path = paths[this.pathIndex];
        if (path) {
          // 貝塞爾曲線插值
          const t = this.progress;
          const cp1x = path.start.x;
          const cp1y = (path.start.y + path.end.y) / 2;
          const cp2x = path.end.x;
          const cp2y = (path.start.y + path.end.y) / 2;

          this.x = Math.pow(1 - t, 3) * path.start.x +
                   3 * Math.pow(1 - t, 2) * t * cp1x +
                   3 * (1 - t) * Math.pow(t, 2) * cp2x +
                   Math.pow(t, 3) * path.end.x;
          this.y = Math.pow(1 - t, 3) * path.start.y +
                   3 * Math.pow(1 - t, 2) * t * cp1y +
                   3 * (1 - t) * Math.pow(t, 2) * cp2y +
                   Math.pow(t, 3) * path.end.y;
        }
      }

      draw(ctx: CanvasRenderingContext2D, color: string) {
        ctx.save();
        ctx.globalAlpha = this.opacity;

        // 發光效果
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // 核心亮點
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        ctx.restore();
      }
    }

    // 定義路徑（根據節點位置）
    const getPaths = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;

      // 節點 Y 位置（5 個主節點 + 2 個分支）
      const nodeYs = [
        height * 0.08,  // 節點 1
        height * 0.24,  // 節點 2
        height * 0.40,  // 節點 3
        height * 0.56,  // 節點 4
        height * 0.72,  // 節點 5
        height * 0.88,  // 分支結果
      ];

      return [
        { start: { x: centerX, y: nodeYs[0] + 50 }, end: { x: centerX, y: nodeYs[1] - 30 }, color: '#8B5CF6' },
        { start: { x: centerX, y: nodeYs[1] + 50 }, end: { x: centerX, y: nodeYs[2] - 30 }, color: '#06B6D4' },
        { start: { x: centerX, y: nodeYs[2] + 50 }, end: { x: centerX, y: nodeYs[3] - 30 }, color: '#10B981' },
        { start: { x: centerX, y: nodeYs[3] + 50 }, end: { x: centerX, y: nodeYs[4] - 30 }, color: '#EC4899' },
        // 分支路徑
        { start: { x: centerX - 40, y: nodeYs[4] + 50 }, end: { x: centerX - 120, y: nodeYs[5] - 20 }, color: '#22C55E' },
        { start: { x: centerX + 40, y: nodeYs[4] + 50 }, end: { x: centerX + 120, y: nodeYs[5] - 20 }, color: '#3B82F6' },
        // 循環路徑
        { start: { x: centerX + 180, y: nodeYs[5] }, end: { x: width - 30, y: nodeYs[1] }, color: '#3B82F6' },
      ];
    };

    // 創建粒子
    let particles: Particle[] = [];
    const initParticles = () => {
      particles = [];
      const paths = getPaths();
      paths.forEach((_, index) => {
        for (let i = 0; i < 8; i++) {
          particles.push(new Particle(index));
        }
      });
    };
    initParticles();

    // 動畫循環
    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const paths = getPaths();

      // 繪製路徑線（虛線）
      paths.forEach((path) => {
        ctx.save();
        ctx.strokeStyle = path.color;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(path.start.x, path.start.y);

        const cp1x = path.start.x;
        const cp1y = (path.start.y + path.end.y) / 2;
        const cp2x = path.end.x;
        const cp2y = (path.start.y + path.end.y) / 2;

        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, path.end.x, path.end.y);
        ctx.stroke();
        ctx.restore();
      });

      // 更新和繪製粒子
      particles.forEach((particle) => {
        particle.update(paths);
        const path = paths[particle.pathIndex];
        if (path) {
          particle.draw(ctx, path.color);
        }
      });

      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}

// 節點組件
function WorkflowNode({
  node,
  index,
  isLast = false
}: {
  node: typeof nodes[0];
  index: number;
  isLast?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center">
      {/* 節點卡片 */}
      <div
        className="relative group"
        style={{ zIndex: 10 }}
      >
        {/* 發光背景 */}
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity duration-500 animate-pulse"
          style={{ backgroundColor: node.glowColor }}
        />

        {/* 卡片本體 */}
        <div
          className="relative bg-gray-900/90 backdrop-blur-sm rounded-2xl p-6 border border-white/10 transform transition-all duration-300 group-hover:scale-105 group-hover:-translate-y-1"
          style={{
            boxShadow: `0 0 30px ${node.glowColor}, inset 0 1px 0 rgba(255,255,255,0.1)`,
          }}
        >
          {/* 步驟編號 */}
          <div
            className="absolute -top-3 -left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{
              backgroundColor: node.color,
              boxShadow: `0 0 15px ${node.glowColor}`,
            }}
          >
            {index + 1}
          </div>

          {/* 圖標 */}
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto"
            style={{
              background: `linear-gradient(135deg, ${node.color}40, ${node.color}20)`,
              border: `1px solid ${node.color}50`,
            }}
          >
            <NodeIcon type={node.icon} className="text-white" />
          </div>

          {/* 標題 */}
          <h3 className="text-lg font-bold text-white text-center mb-1">
            {node.title}
          </h3>
          <p className="text-sm text-gray-400 text-center">
            {node.subtitle}
          </p>

          {/* 裝飾性邊角 */}
          <div
            className="absolute top-0 right-0 w-12 h-12 opacity-20"
            style={{
              background: `linear-gradient(135deg, ${node.color}, transparent)`,
              borderRadius: '0 1rem 0 1rem',
            }}
          />
        </div>
      </div>

      {/* 連接指示器 */}
      {!isLast && (
        <div className="h-16 flex items-center justify-center" style={{ zIndex: 5 }}>
          <div
            className="w-3 h-3 rounded-full animate-bounce"
            style={{
              backgroundColor: node.color,
              boxShadow: `0 0 10px ${node.glowColor}`,
              animationDelay: `${index * 0.2}s`,
            }}
          />
        </div>
      )}
    </div>
  );
}

// 分支結果組件
function BranchResults() {
  return (
    <div className="relative mt-8" style={{ zIndex: 10 }}>
      {/* 判斷節點 */}
      <div className="flex justify-center mb-8">
        <WorkflowNode node={nodes[4]} index={4} isLast />
      </div>

      {/* 分支結果 */}
      <div className="flex justify-center gap-8 md:gap-16">
        {/* 完成分支 */}
        <div className="relative group">
          <div className="absolute inset-0 rounded-xl blur-lg opacity-50 group-hover:opacity-80 transition-opacity bg-green-500/30" />
          <div className="relative bg-gray-900/90 backdrop-blur-sm rounded-xl p-5 border border-green-500/30 transform transition-all duration-300 group-hover:scale-105">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <span className="text-green-400 font-bold text-lg">完成</span>
                <p className="text-gray-400 text-xs">任務結束</p>
              </div>
            </div>
          </div>
        </div>

        {/* 繼續分支 */}
        <div className="relative group">
          <div className="absolute inset-0 rounded-xl blur-lg opacity-50 group-hover:opacity-80 transition-opacity bg-blue-500/30" />
          <div className="relative bg-gray-900/90 backdrop-blur-sm rounded-xl p-5 border border-blue-500/30 transform transition-all duration-300 group-hover:scale-105">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <span className="text-blue-400 font-bold text-lg">繼續</span>
                <p className="text-gray-400 text-xs">建立新任務</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 主組件
export function AnimatedWorkflow() {
  return (
    <div className="py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-4">
          完整自動化監控循環
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Claude Code 監控系統通過以下流程實現全自動化的任務監控與通知。
          整個過程無需人工介入，系統會自動判斷任務是否完成並決定後續行動。
        </p>
      </div>

      {/* 流程圖容器 */}
      <div className="relative bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 rounded-3xl p-8 mx-auto max-w-2xl overflow-hidden">
        {/* 背景網格 */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />

        {/* 流動粒子 */}
        <FlowingParticles />

        {/* 節點 */}
        <div className="relative flex flex-col items-center">
          {nodes.slice(0, 4).map((node, index) => (
            <WorkflowNode
              key={node.id}
              node={node}
              index={index}
            />
          ))}

          {/* 分支 */}
          <BranchResults />
        </div>

        {/* 循環箭頭指示 */}
        <div className="absolute right-4 top-1/3 bottom-1/3 flex items-center">
          <div className="flex flex-col items-center gap-2 text-blue-400/50">
            <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
            </svg>
            <span className="text-xs writing-mode-vertical transform rotate-180" style={{ writingMode: 'vertical-rl' }}>
              循環監控
            </span>
          </div>
        </div>
      </div>

      {/* 圖例 */}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        {[
          { color: '#8B5CF6', label: '用戶操作' },
          { color: '#06B6D4', label: '系統自動' },
          { color: '#10B981', label: 'Claude 執行' },
          { color: '#EC4899', label: '通知記錄' },
          { color: '#F59E0B', label: '判斷決策' },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 backdrop-blur-sm rounded-full border border-white/10"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{
                backgroundColor: item.color,
                boxShadow: `0 0 8px ${item.color}`,
              }}
            />
            <span className="text-sm text-gray-300">{item.label}</span>
          </div>
        ))}
      </div>

      {/* 系統特點 */}
      <div className="mt-12 max-w-4xl mx-auto px-4">
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/10">
          <h3 className="text-xl font-bold text-white mb-6">系統特點</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: '🎯', title: '分鐘級精度', desc: '支援精確到分鐘的任務排程', color: '#22C55E' },
              { icon: '🔄', title: '自動循環', desc: '未完成任務自動建立下次監控', color: '#3B82F6' },
              { icon: '🔔', title: '即時通知', desc: '執行結果即時推送到 Discord', color: '#8B5CF6' },
              { icon: '📊', title: '歷史記錄', desc: '所有執行記錄保存在 Firebase', color: '#F59E0B' },
            ].map((feature) => (
              <div
                key={feature.title}
                className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: `${feature.color}20` }}
                >
                  {feature.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-white">{feature.title}</h4>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
