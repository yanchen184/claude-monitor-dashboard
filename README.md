# Claude Task Scheduler - Frontend Dashboard

Claude Code 任務排程監控儀表板

## 專案資訊

| 項目 | 內容 |
|------|------|
| **版本** | 1.0.0 |
| **線上網址** | https://yanchen184.github.io/claude-monitor-dashboard/ |
| **後端專案** | [claude-task-scheduler](../claude-task-scheduler) |

---

## 核心功能

### 1. 使用本地 Claude Code CLI 快速處理一次性問題

透過 API 建立排程任務，後端會在指定時間自動呼叫 Claude Code CLI 執行：

```bash
claude --print --dangerously-skip-permissions -p "你的提示詞"
```

- **快速執行**：使用 `--print` 模式，跳過 Electron UI
- **免確認**：`--dangerously-skip-permissions` 跳過權限確認
- **目標驗證**：自動驗證任務是否達成目標

### 2. 任務完成後發送 Discord 通知

無論任務成功或失敗，都會發送 Discord Webhook 通知：

| 狀態 | 通知 |
|------|------|
| **成功** | ✅ 綠色 Embed，顯示執行結果摘要 |
| **失敗** | ❌ 紅色 Embed，顯示失敗原因 |
| **重試** | 🔄 橘色 Embed，顯示重試次數 |

---

## 技術棧

| 類別 | 技術 |
|------|------|
| **框架** | React 19 + TypeScript |
| **建置工具** | Vite |
| **樣式** | Tailwind CSS |
| **資料庫** | Firebase Realtime Database |
| **部署** | GitHub Pages + GitHub Actions |

---

## 功能特點

- **即時監控**：Firebase Realtime Database 即時同步任務狀態
- **任務管理**：查看、篩選、刪除排程任務
- **流程視覺化**：清晰展示系統執行流程
- **響應式設計**：支援桌面與行動裝置

---

## 開發

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 建置
npm run build

# 預覽建置結果
npm run preview
```

---

## 部署

使用 GitHub Actions 自動部署到 GitHub Pages。

推送到 `master` 分支後會自動觸發部署。

---

## 相關連結

- **後端 Repository**: [claude-task-scheduler](../claude-task-scheduler)
- **後端 API**: `http://localhost:8100`
- **Firebase Console**: [forbidden-beauty](https://console.firebase.google.com/project/forbidden-beauty)
