export interface StudySubject {
  id: string;
  name: string;
  color: string;
  dailyTargetMinutes: number; // 今日の目標時間（分）
  totalTargetMinutes: number; // 無期限の目標時間（分）
  loggedSeconds: number; // 全体の記録済み時間（秒）
  dailyLogs: Record<string, number>; // 日付ごとの記録（"YYYY-MM-DD" → 秒）
}

export interface StudyLog {
  subjectId: string;
  durationSeconds: number;
  date: string; // ISO date string
}

/** 今日の日付を "YYYY-MM-DD" で返す */
export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 今日の記録秒数を取得 */
export function getTodaySeconds(subject: StudySubject): number {
  return subject.dailyLogs?.[getTodayKey()] ?? 0;
}

export const SUBJECT_COLORS = [
  { name: "ローズ", value: "#f43f5e", bg: "bg-rose-500", ring: "ring-rose-500/30" },
  { name: "アンバー", value: "#f59e0b", bg: "bg-amber-500", ring: "ring-amber-500/30" },
  { name: "エメラルド", value: "#10b981", bg: "bg-emerald-500", ring: "ring-emerald-500/30" },
  { name: "シアン", value: "#06b6d4", bg: "bg-cyan-500", ring: "ring-cyan-500/30" },
  { name: "バイオレット", value: "#8b5cf6", bg: "bg-violet-500", ring: "ring-violet-500/30" },
  { name: "ピンク", value: "#ec4899", bg: "bg-pink-500", ring: "ring-pink-500/30" },
];
