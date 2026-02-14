"use client";

import { useState } from "react";
import { StudySubject, getTodaySeconds } from "@/types/study";

interface StudyProgressProps {
  subjects: StudySubject[];
}

type ViewMode = "daily" | "total";

// Dual-ring arc: outer = daily, inner = total
function DualArc({
  subject,
  size,
  mode,
}: {
  subject: StudySubject;
  size: number;
  mode: ViewMode;
}) {
  const todaySeconds = getTodaySeconds(subject);
  const todayMinutes = todaySeconds / 60;
  const totalMinutes = subject.loggedSeconds / 60;

  const dailyProgress = Math.min(todayMinutes / subject.dailyTargetMinutes, 1);
  const totalProgress = Math.min(totalMinutes / subject.totalTargetMinutes, 1);

  const outerRadius = (size - 12) / 2;
  const innerRadius = outerRadius - 10;
  const outerCirc = 2 * Math.PI * outerRadius;
  const innerCirc = 2 * Math.PI * innerRadius;
  const outerOffset = outerCirc - dailyProgress * outerCirc;
  const innerOffset = innerCirc - totalProgress * innerCirc;

  const isDaily = mode === "daily";
  const progress = isDaily ? dailyProgress : totalProgress;
  const loggedMins = isDaily ? todayMinutes : totalMinutes;
  const targetMins = isDaily
    ? subject.dailyTargetMinutes
    : subject.totalTargetMinutes;
  const remainingMins = Math.max(targetMins - loggedMins, 0);
  const remainingH = Math.floor(remainingMins / 60);
  const remainingM = Math.floor(remainingMins % 60);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Outer track (daily) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={outerRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth={5}
            className="text-white/5"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={outerRadius}
            fill="none"
            stroke={subject.color}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={outerCirc}
            strokeDashoffset={outerOffset}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
          {/* Inner track (total) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            className="text-white/5"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            fill="none"
            stroke={subject.color}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={innerCirc}
            strokeDashoffset={innerOffset}
            opacity={0.4}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        {/* Center percentage */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-semibold text-white">
            {Math.floor(progress * 100)}%
          </span>
        </div>
      </div>
      {/* Label */}
      <div className="text-center">
        <p className="text-xs font-medium text-white truncate max-w-24">
          {subject.name}
        </p>
        {progress >= 1 ? (
          <p className="text-[10px] text-emerald-400 mt-0.5">達成！</p>
        ) : (
          <p className="text-[10px] text-slate-500 mt-0.5">
            残り {remainingH > 0 ? `${remainingH}h ` : ""}
            {remainingM}m
          </p>
        )}
      </div>
    </div>
  );
}

export default function StudyProgress({ subjects }: StudyProgressProps) {
  const [mode, setMode] = useState<ViewMode>("daily");

  if (subjects.length === 0) return null;

  // Daily stats
  const todayTotal = subjects.reduce((s, sub) => s + getTodaySeconds(sub), 0);
  const todayTargetTotal = subjects.reduce(
    (s, sub) => s + sub.dailyTargetMinutes * 60,
    0,
  );
  const dailyOverall =
    todayTargetTotal > 0 ? Math.min(todayTotal / todayTargetTotal, 1) : 0;

  // Total stats
  const totalLogged = subjects.reduce((s, sub) => s + sub.loggedSeconds, 0);
  const totalTarget = subjects.reduce(
    (s, sub) => s + sub.totalTargetMinutes * 60,
    0,
  );
  const totalOverall =
    totalTarget > 0 ? Math.min(totalLogged / totalTarget, 1) : 0;

  const isDaily = mode === "daily";
  const overallProgress = isDaily ? dailyOverall : totalOverall;
  const loggedSecs = isDaily ? todayTotal : totalLogged;
  const loggedH = Math.floor(loggedSecs / 3600);
  const loggedM = Math.floor((loggedSecs % 3600) / 60);

  return (
    <div className="w-full">
      {/* Header with tabs */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium tracking-[0.2em] uppercase text-slate-400">
          学習進捗
        </h2>
        <div className="flex rounded-full bg-white/5 border border-white/10 p-0.5">
          <button
            onClick={() => setMode("daily")}
            className={`text-[10px] px-3 py-1 rounded-full transition-all ${
              isDaily
                ? "bg-white/10 text-white"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            今日
          </button>
          <button
            onClick={() => setMode("total")}
            className={`text-[10px] px-3 py-1 rounded-full transition-all ${
              !isDaily
                ? "bg-white/10 text-white"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            総計
          </button>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-400">
            {isDaily ? "今日の進捗" : "全体の進捗"}
          </span>
          <span className="text-xs text-slate-400">
            {loggedH}h {loggedM}m 学習済み
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isDaily
                ? "bg-linear-to-r from-amber-500 to-rose-500"
                : "bg-linear-to-r from-violet-500 to-cyan-500"
            }`}
            style={{ width: `${overallProgress * 100}%` }}
          />
        </div>
        <p className="text-right text-xs text-slate-500 mt-1">
          {Math.floor(overallProgress * 100)}%
        </p>
      </div>

      {/* Per-subject arcs */}
      <div className="flex flex-wrap justify-center gap-5">
        {subjects.map((subject) => (
          <DualArc key={subject.id} subject={subject} size={100} mode={mode} />
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4 text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-1 rounded-full bg-white/30" />
          <span>外側: 今日</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 rounded-full bg-white/15" />
          <span>内側: 総計</span>
        </div>
      </div>
    </div>
  );
}
