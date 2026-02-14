"use client";

import { useMemo } from "react";
import { StudySubject } from "@/types/study";

interface StudyCalendarProps {
  subjects: StudySubject[];
}

function getHeatmapColor(seconds: number, maxSeconds: number): string {
  if (seconds === 0) return "bg-white/3";

  const percent = Math.min(seconds / maxSeconds, 1);

  // グラデーション: 薄紫 → 青 → 紫 → ピンク
  if (percent < 0.25) {
    return "bg-violet-900/40";
  } else if (percent < 0.5) {
    return "bg-blue-700/50";
  } else if (percent < 0.75) {
    return "bg-violet-600/60";
  } else {
    return "bg-pink-600/70";
  }
}

export default function StudyCalendar({ subjects }: StudyCalendarProps) {
  if (subjects.length === 0) return null;

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  // 月の日数とスタート曜日
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  // 各日の全習教科の学習時間合計を計算
  const dailyTotals: Record<number, number> = {};
  let maxSeconds = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    let totalSecs = 0;
    subjects.forEach((subject) => {
      totalSecs += subject.dailyLogs?.[dateStr] ?? 0;
    });
    dailyTotals[day] = totalSecs;
    maxSeconds = Math.max(maxSeconds, totalSecs);
  }

  // カレンダーの行を生成
  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = Array(startDayOfWeek).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];

  const maxHours = maxSeconds / 3600;

  return (
    <div className="w-full">
      <h2 className="text-sm font-medium tracking-[0.2em] uppercase text-slate-400 mb-4">
        学習カレンダー
      </h2>

      {/* Month title */}
      <div className="text-center mb-4">
        <p className="text-xs text-slate-500">
          {monthNames[month]} {year}
        </p>
      </div>

      {/* Calendar */}
      <div className="bg-white/3 border border-white/10 rounded-xl p-3 mb-4">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] font-medium text-slate-500 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="space-y-1">
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="grid grid-cols-7 gap-1">
              {week.map((day, dayIdx) => {
                if (day === null) {
                  return (
                    <div
                      key={`empty-${dayIdx}`}
                      className="aspect-square rounded-lg"
                    />
                  );
                }

                const seconds = dailyTotals[day] ?? 0;
                const hours = seconds / 3600;
                const isToday =
                  day === today.getDate() && month === today.getMonth();

                return (
                  <button
                    key={day}
                    type="button"
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium cursor-default transition-all group relative ${getHeatmapColor(
                      seconds,
                      maxSeconds || 1,
                    )} ${
                      isToday
                        ? "ring-2 ring-cyan-400 font-bold text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                    title={`${day}: ${hours.toFixed(1)}h`}
                    disabled
                  >
                    {day}
                    {/* Tooltip */}
                    {hours > 0 && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 bg-slate-900 text-white text-[9px] px-2 py-1 rounded whitespace-nowrap pointer-events-none transition-opacity z-10 border border-white/20">
                        {hours.toFixed(1)}h
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap legend */}
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span>学習量:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white/3" />
          <span>0h</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-violet-900/40" />
          <span>少</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-700/50" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-violet-600/60" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-pink-600/70" />
          <span>多</span>
        </div>
        {maxHours > 0 && (
          <span className="ml-auto">最大: {maxHours.toFixed(1)}h</span>
        )}
      </div>
    </div>
  );
}
