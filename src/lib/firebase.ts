import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  getDatabase,
  ref as dbRef,
  push,
  get,
  set,
  remove,
  query,
  orderByChild,
  limitToLast,
  onValue,
  type DatabaseReference,
  type DataSnapshot
} from 'firebase/database';

// Firebase 配置 - 使用 forbidden-beauty 專案
const firebaseConfig = {
  apiKey: "AIzaSyDrAsh4pLbCebHSogupG8daABhRYdI2prk",
  authDomain: "forbidden-beauty.firebaseapp.com",
  databaseURL: "https://forbidden-beauty-default-rtdb.firebaseio.com",
  projectId: "forbidden-beauty",
  storageBucket: "forbidden-beauty.firebasestorage.app",
  messagingSenderId: "648798597728",
  appId: "1:648798597728:web:b4a446788abf83ea518905",
  measurementId: "G-YGWRFWMNK3"
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

// Realtime Database 規則要求 auth != null，所有讀寫前先完成匿名登入
async function signIn(): Promise<void> {
  await auth.authStateReady();
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }
}

const authReady: Promise<void> = signIn().catch((error: unknown) => {
  console.error('Firebase 匿名登入失敗:', error);
  throw error;
});

async function ref(path: string): Promise<DatabaseReference> {
  await authReady;
  return dbRef(database, path);
}

function subscribeAfterAuth(
  path: string,
  onData: (snapshot: DataSnapshot) => void
): () => void {
  let unsubscribe: (() => void) | null = null;
  let cancelled = false;

  ref(path)
    .then((r) => {
      if (cancelled) return;
      unsubscribe = onValue(r, onData, (error) => {
        console.error(`訂閱 ${path} 失敗:`, error);
      });
    })
    .catch((error: unknown) => {
      console.error(`訂閱 ${path} 前登入失敗:`, error);
    });

  return () => {
    cancelled = true;
    unsubscribe?.();
  };
}

// 監控任務類型
export interface MonitorTask {
  id: string;
  name: string;
  goal: string;  // 任務目標，用於判斷任務是否達成
  schedule: string;
  nextRun: string;
  prompt: string;
  completed: boolean;
  lastCompleted: string | null;
  createdAt: string;
  executing?: boolean;
}

// 監控記錄類型
export interface MonitorLog {
  id?: string;
  taskId: string;
  taskName: string;
  executedAt: string;
  status: 'success' | 'warning' | 'error';
  results: Record<string, unknown>;
  conclusion: string;
  nextActions: string[];
}

// 任務統計類型
export interface TaskStats {
  taskId: string;
  lastRun: string;
  runCount: number;
  successCount: number;
}

// 寫入監控日誌
export async function writeMonitorLog(log: Omit<MonitorLog, 'id'>): Promise<string> {
  const logsRef = await ref('claude-monitor/logs');
  const newLogRef = await push(logsRef, log);

  // 更新任務統計
  await updateTaskStats(log.taskId, log.status === 'success');

  return newLogRef.key || '';
}

// 更新任務統計
async function updateTaskStats(taskId: string, isSuccess: boolean): Promise<void> {
  const statsRef = await ref(`claude-monitor/tasks/${taskId}`);
  const snapshot = await get(statsRef);

  const currentStats: TaskStats = snapshot.exists()
    ? snapshot.val()
    : { taskId, lastRun: '', runCount: 0, successCount: 0 };

  currentStats.lastRun = new Date().toISOString();
  currentStats.runCount += 1;
  if (isSuccess) {
    currentStats.successCount += 1;
  }

  await set(statsRef, currentStats);
}

// 獲取監控日誌
export async function getMonitorLogs(limit: number = 50): Promise<MonitorLog[]> {
  const logsRef = await ref('claude-monitor/logs');
  const logsQuery = query(logsRef, orderByChild('executedAt'), limitToLast(limit));
  const snapshot = await get(logsQuery);

  if (!snapshot.exists()) {
    return [];
  }

  const logs: MonitorLog[] = [];
  snapshot.forEach((childSnapshot) => {
    logs.push({
      id: childSnapshot.key || '',
      ...childSnapshot.val()
    });
  });

  // 按時間倒序排列
  return logs.reverse();
}

// 獲取特定任務的日誌
export async function getTaskLogs(taskId: string, limit: number = 20): Promise<MonitorLog[]> {
  const logs = await getMonitorLogs(100);
  return logs.filter(log => log.taskId === taskId).slice(0, limit);
}

// 獲取任務統計
export async function getTaskStats(taskId: string): Promise<TaskStats | null> {
  const statsRef = await ref(`claude-monitor/tasks/${taskId}`);
  const snapshot = await get(statsRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val();
}

// 獲取所有任務統計
export async function getAllTaskStats(): Promise<TaskStats[]> {
  const statsRef = await ref('claude-monitor/tasks');
  const snapshot = await get(statsRef);

  if (!snapshot.exists()) {
    return [];
  }

  const stats: TaskStats[] = [];
  snapshot.forEach((childSnapshot) => {
    stats.push(childSnapshot.val());
  });

  return stats;
}

// 獲取所有監控任務
export async function getMonitorTasks(): Promise<MonitorTask[]> {
  const tasksRef = await ref('claude-monitor/tasks');
  const snapshot = await get(tasksRef);

  if (!snapshot.exists()) {
    return [];
  }

  const tasks: MonitorTask[] = [];
  snapshot.forEach((childSnapshot) => {
    const task = childSnapshot.val();
    // 只包含有 name 欄位的任務（排除統計資料）
    if (task.name) {
      tasks.push(task);
    }
  });

  // 按 nextRun 排序
  return tasks.sort((a, b) =>
    new Date(a.nextRun || 0).getTime() - new Date(b.nextRun || 0).getTime()
  );
}

// 即時訂閱任務更新
export function subscribeToTasks(callback: (tasks: MonitorTask[]) => void): () => void {
  return subscribeAfterAuth('claude-monitor/tasks', (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }

    const tasks: MonitorTask[] = [];
    snapshot.forEach((childSnapshot) => {
      const task = childSnapshot.val();
      // 只包含有 name 欄位的任務（排除統計資料）
      if (task.name) {
        tasks.push(task);
      }
    });

    // 按 nextRun 排序
    callback(tasks.sort((a, b) =>
      new Date(a.nextRun || 0).getTime() - new Date(b.nextRun || 0).getTime()
    ));
  });
}

// 即時訂閱日誌更新
export function subscribeToLogs(callback: (logs: MonitorLog[]) => void): () => void {
  return subscribeAfterAuth('claude-monitor/logs', (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }

    const logs: MonitorLog[] = [];
    snapshot.forEach((childSnapshot) => {
      logs.push({
        id: childSnapshot.key || '',
        ...childSnapshot.val()
      });
    });

    // 按時間倒序排列
    callback(logs.sort((a, b) =>
      new Date(b.executedAt).getTime() - new Date(a.executedAt).getTime()
    ));
  });
}

// 刪除監控任務
export async function deleteMonitorTask(taskId: string): Promise<void> {
  const taskRef = await ref(`claude-monitor/tasks/${taskId}`);
  await remove(taskRef);
}

// 新增監控任務
export async function addMonitorTask(
  task: Omit<MonitorTask, 'completed' | 'lastCompleted' | 'createdAt' | 'executing'>
): Promise<void> {
  const taskRef = await ref(`claude-monitor/tasks/${task.id}`);
  await set(taskRef, {
    ...task,
    completed: false,
    lastCompleted: null,
    createdAt: new Date().toISOString(),
    executing: false,
  });
}

// 更新任務的下次執行時間
export async function updateTaskNextRun(taskId: string, nextRun: string): Promise<void> {
  const taskRef = await ref(`claude-monitor/tasks/${taskId}`);
  const snapshot = await get(taskRef);

  if (!snapshot.exists()) {
    throw new Error(`Task ${taskId} not found`);
  }

  const task = snapshot.val();
  await set(taskRef, {
    ...task,
    nextRun,
  });
}

// 更新任務（部分更新）
export async function updateMonitorTask(
  taskId: string,
  updates: Partial<Pick<MonitorTask, 'name' | 'goal' | 'schedule' | 'nextRun' | 'prompt'>>
): Promise<void> {
  const taskRef = await ref(`claude-monitor/tasks/${taskId}`);
  const snapshot = await get(taskRef);

  if (!snapshot.exists()) {
    throw new Error(`Task ${taskId} not found`);
  }

  const task = snapshot.val();
  await set(taskRef, {
    ...task,
    ...updates,
  });
}

// ============================================================
// Claude Task Scheduler 相關函式
// ============================================================

import type { ScheduledTask } from './types';

const TASK_SCHEDULER_PATH = 'claude-task-scheduler/tasks';

// 獲取所有排程任務
export async function getScheduledTasks(): Promise<ScheduledTask[]> {
  const tasksRef = await ref(TASK_SCHEDULER_PATH);
  const snapshot = await get(tasksRef);

  if (!snapshot.exists()) {
    return [];
  }

  const tasks: ScheduledTask[] = [];
  snapshot.forEach((childSnapshot) => {
    tasks.push(childSnapshot.val());
  });

  // 按 trigger_time 排序
  return tasks.sort((a, b) =>
    new Date(a.trigger_time).getTime() - new Date(b.trigger_time).getTime()
  );
}

// 即時訂閱排程任務更新
export function subscribeToScheduledTasks(callback: (tasks: ScheduledTask[]) => void): () => void {
  return subscribeAfterAuth(TASK_SCHEDULER_PATH, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }

    const tasks: ScheduledTask[] = [];
    snapshot.forEach((childSnapshot) => {
      tasks.push(childSnapshot.val());
    });

    // 按 trigger_time 排序
    callback(tasks.sort((a, b) =>
      new Date(a.trigger_time).getTime() - new Date(b.trigger_time).getTime()
    ));
  });
}

// 獲取單一排程任務
export async function getScheduledTask(taskId: string): Promise<ScheduledTask | null> {
  const taskRef = await ref(`${TASK_SCHEDULER_PATH}/${taskId}`);
  const snapshot = await get(taskRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val();
}

// 刪除排程任務
export async function deleteScheduledTask(taskId: string): Promise<void> {
  const taskRef = await ref(`${TASK_SCHEDULER_PATH}/${taskId}`);
  await remove(taskRef);
}

// 更新排程任務（部分更新）
export async function updateScheduledTask(
  taskId: string,
  updates: Partial<Pick<ScheduledTask, 'max_retries' | 'retry_delay_minutes' | 'timeout_seconds' | 'additional_prompt'>>
): Promise<void> {
  const taskRef = await ref(`${TASK_SCHEDULER_PATH}/${taskId}`);
  const snapshot = await get(taskRef);

  if (!snapshot.exists()) {
    throw new Error(`Task ${taskId} not found`);
  }

  const task = snapshot.val();
  await set(taskRef, {
    ...task,
    ...updates,
  });
}

// 重新排程失敗的任務（設定額外提示詞後自動重新排程）
export async function rescheduleFailedTask(
  taskId: string,
  additionalPrompt: string
): Promise<void> {
  const taskRef = await ref(`${TASK_SCHEDULER_PATH}/${taskId}`);
  const snapshot = await get(taskRef);

  if (!snapshot.exists()) {
    throw new Error(`Task ${taskId} not found`);
  }

  const task = snapshot.val() as ScheduledTask;

  // 設定下一分鐘的執行時間
  const nextMinute = new Date();
  nextMinute.setMinutes(nextMinute.getMinutes() + 1);
  nextMinute.setSeconds(0);
  nextMinute.setMilliseconds(0);

  await set(taskRef, {
    ...task,
    additional_prompt: additionalPrompt,
    status: 'pending',
    trigger_time: nextMinute.toISOString(),
    // 不重置 retry_count，讓歷史記錄保持完整
  });
}

// 根據狀態取得任務
export async function getScheduledTasksByStatus(status: string): Promise<ScheduledTask[]> {
  const tasks = await getScheduledTasks();
  return tasks.filter(task => task.status === status);
}

// 建立新的排程任務
export interface CreateTaskInput {
  name: string;
  goal: string;
  prompt: string;
  trigger_time: string;
  max_retries?: number;
  retry_delay_minutes?: number;
  timeout_seconds?: number;
}

export async function createScheduledTask(input: CreateTaskInput): Promise<ScheduledTask> {
  const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const now = new Date().toISOString();

  const newTask: ScheduledTask = {
    id: taskId,
    name: input.name,
    goal: input.goal,
    prompt: input.prompt,
    trigger_time: input.trigger_time,
    status: 'pending',
    retry_count: 0,
    max_retries: input.max_retries ?? 3,
    retry_delay_minutes: input.retry_delay_minutes ?? 5,
    timeout_seconds: input.timeout_seconds ?? 120,
    result_summary: null,
    created_at: now,
    last_executed_at: null,
    execution_history: [],
    additional_prompt: null,
    next_task_id: null,
    parent_task_id: null,
  };

  const taskRef = await ref(`${TASK_SCHEDULER_PATH}/${taskId}`);
  await set(taskRef, newTask);

  return newTask;
}

export { database, app };
