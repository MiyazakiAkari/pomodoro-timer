"use client";

import { useState } from "react";
import { StudySubject, SUBJECT_COLORS, getTodaySeconds } from "@/types/study";

interface SubjectManagerProps {
  subjects: StudySubject[];
  activeSubjectId: string | null;
  onAddSubject: (subject: StudySubject) => void;
  onDeleteSubject: (id: string) => void;
  onSelectSubject: (id: string) => void;
}

export default function SubjectManager({
  subjects,
  activeSubjectId,
  onAddSubject,
  onDeleteSubject,
  onSelectSubject,
}: SubjectManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [dailyTargetHours, setDailyTargetHours] = useState("2");
  const [totalTargetHours, setTotalTargetHours] = useState("100");
  const [selectedColor, setSelectedColor] = useState(SUBJECT_COLORS[0].value);

  const handleAdd = () => {
    if (!name.trim()) return;
    const subject: StudySubject = {
      id: crypto.randomUUID(),
      name: name.trim(),
      color: selectedColor,
      dailyTargetMinutes: parseFloat(dailyTargetHours) * 60,
      totalTargetMinutes: parseFloat(totalTargetHours) * 60,
      loggedSeconds: 0,
      dailyLogs: {},
    };
    onAddSubject(subject);
    setName("");
    setDailyTargetHours("2");
    setTotalTargetHours("100");
    setSelectedColor(SUBJECT_COLORS[0].value);
    setIsAdding(false);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium tracking-[0.2em] uppercase text-slate-400">
          学習分野
        </h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="text-xs text-slate-400 hover:text-white border border-white/10 rounded-full px-3 py-1 hover:bg-white/5 transition-all"
        >
          {isAdding ? "キャンセル" : "+ 追加"}
        </button>
      </div>

      {/* Add form */}
      {isAdding && (
        <div className="mb-4 p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="分野名（例: 数学、英語）"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-white/30"
          />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs text-slate-500 shrink-0">今日:</label>
              <input
                type="number"
                value={dailyTargetHours}
                onChange={(e) => setDailyTargetHours(e.target.value)}
                min="0.5"
                max="24"
                step="0.5"
                className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-white/30"
              />
              <span className="text-xs text-slate-500">h</span>
            </div>
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs text-slate-500 shrink-0">総計:</label>
              <input
                type="number"
                value={totalTargetHours}
                onChange={(e) => setTotalTargetHours(e.target.value)}
                min="1"
                max="9999"
                className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-white/30"
              />
              <span className="text-xs text-slate-500">h</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500 shrink-0">色:</label>
            <div className="flex gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setSelectedColor(c.value)}
                  className={`w-6 h-6 rounded-full transition-all ${
                    selectedColor === c.value
                      ? "ring-2 ring-offset-2 ring-offset-slate-900"
                      : "hover:scale-110"
                  }`}
                  style={{
                    backgroundColor: c.value,
                    ...(selectedColor === c.value
                      ? { outlineColor: c.value }
                      : {}),
                  }}
                />
              ))}
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm text-white font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            追加する
          </button>
        </div>
      )}

      {/* Subject list */}
      {subjects.length === 0 ? (
        <p className="text-xs text-slate-600 text-center py-4">
          学習分野を追加してください
        </p>
      ) : (
        <div className="space-y-2">
          {subjects.map((subject) => {
            const isSelected = subject.id === activeSubjectId;
            const todaySeconds = getTodaySeconds(subject);
            const todayMinutes = todaySeconds / 60;
            const totalMinutes = subject.loggedSeconds / 60;
            const dailyPercent = Math.min(
              (todayMinutes / subject.dailyTargetMinutes) * 100,
              100,
            );
            const totalPercent = Math.min(
              (totalMinutes / subject.totalTargetMinutes) * 100,
              100,
            );

            return (
              <button
                key={subject.id}
                onClick={() => onSelectSubject(subject.id)}
                className={`w-full group relative p-3 rounded-xl border transition-all text-left ${
                  isSelected
                    ? "bg-white/10 border-white/20"
                    : "bg-white/3 border-white/5 hover:bg-white/6"
                }`}
              >
                <div className="relative flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: subject.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-white font-medium truncate">
                        {subject.name}
                      </span>
                    </div>
                    {/* Daily progress */}
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] text-slate-500 w-7 shrink-0">
                        今日
                      </span>
                      <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${dailyPercent}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0 w-20 text-right">
                        {Math.floor(todayMinutes / 60)}h{" "}
                        {Math.floor(todayMinutes % 60)}m{" / "}
                        {subject.dailyTargetMinutes / 60}h
                      </span>
                    </div>
                    {/* Total progress */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 w-7 shrink-0">
                        総計
                      </span>
                      <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 opacity-60"
                          style={{
                            width: `${totalPercent}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0 w-20 text-right">
                        {Math.floor(totalMinutes / 60)}h{" "}
                        {Math.floor(totalMinutes % 60)}m{" / "}
                        {Math.floor(subject.totalTargetMinutes / 60)}h
                      </span>
                    </div>
                  </div>
                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSubject(subject.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all shrink-0"
                    aria-label="削除"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
