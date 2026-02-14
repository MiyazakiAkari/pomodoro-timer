"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { StudySubject, getTodayKey } from "@/types/study";
import SubjectManager from "./SubjectManager";
import StudyProgress from "./StudyProgress";
import StudyCalendar from "./StudyCalendar";

type TimerPhase = "work" | "break";

// localStorage helpers
function loadSubjects(): StudySubject[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("pomodoro-subjects");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown>[];
    // Migrate old data that may lack new fields
    return parsed.map((s) => ({
      ...s,
      dailyTargetMinutes:
        (s.dailyTargetMinutes as number) ??
        ((s as Record<string, unknown>).targetMinutes as number) ??
        120,
      totalTargetMinutes:
        (s.totalTargetMinutes as number) ??
        ((s as Record<string, unknown>).targetMinutes as number) ??
        6000,
      dailyLogs: (s.dailyLogs as Record<string, number>) ?? {},
    })) as StudySubject[];
  } catch {
    return [];
  }
}

function saveSubjects(subjects: StudySubject[]) {
  localStorage.setItem("pomodoro-subjects", JSON.stringify(subjects));
}

// Circular progress ring component
function CircleProgress({
  radius,
  stroke,
  progress,
  color,
}: {
  radius: number;
  stroke: number;
  progress: number;
  color: string;
}) {
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <svg
      width={radius * 2}
      height={radius * 2}
      className="absolute inset-0 m-auto -rotate-90"
    >
      {/* Background ring */}
      <circle
        cx={radius}
        cy={radius}
        r={normalizedRadius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-white/10"
      />
      {/* Progress ring */}
      <circle
        cx={radius}
        cy={radius}
        r={normalizedRadius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        style={{ transition: "stroke-dashoffset 0.5s ease" }}
      />
    </svg>
  );
}

export default function PomodoroTimer() {
  const WORK_DURATION = 25 * 60;
  const BREAK_DURATION = 5 * 60;

  const [timeLeft, setTimeLeft] = useState(WORK_DURATION);
  const [phase, setPhase] = useState<TimerPhase>("work");
  const [isActive, setIsActive] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  // Study subject state
  const [subjects, setSubjects] = useState<StudySubject[]>([]);
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [elapsedInSession, setElapsedInSession] = useState(0);
  const [showPanel, setShowPanel] = useState(false);

  // Load subjects from localStorage on mount
  useEffect(() => {
    setSubjects(loadSubjects());
  }, []);

  // Persist subjects to localStorage
  useEffect(() => {
    if (subjects.length > 0) {
      saveSubjects(subjects);
    }
  }, [subjects]);

  const totalDuration = phase === "work" ? WORK_DURATION : BREAK_DURATION;
  const progress = timeLeft / totalDuration;

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
        if (phase === "work") {
          setElapsedInSession((prev) => prev + 1);
        }
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // Log work session to active subject
      if (phase === "work") {
        logSessionToSubject();
        setSessionCount((prev) => prev + 1);
        setPhase("break");
        setTimeLeft(BREAK_DURATION);
      } else {
        setPhase("work");
        setTimeLeft(WORK_DURATION);
      }
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, phase]);

  // Log elapsed time to the active subject
  const logSessionToSubject = useCallback(() => {
    if (activeSubjectId && elapsedInSession > 0) {
      const todayKey = getTodayKey();
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === activeSubjectId
            ? {
                ...s,
                loggedSeconds: s.loggedSeconds + elapsedInSession,
                dailyLogs: {
                  ...s.dailyLogs,
                  [todayKey]: (s.dailyLogs[todayKey] ?? 0) + elapsedInSession,
                },
              }
            : s,
        ),
      );
      setElapsedInSession(0);
    }
  }, [activeSubjectId, elapsedInSession]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    // Log any elapsed work time before reset
    if (phase === "work" && elapsedInSession > 0) {
      logSessionToSubject();
    }
    setIsActive(false);
    setPhase("work");
    setTimeLeft(WORK_DURATION);
    setSessionCount(0);
    setElapsedInSession(0);
  };

  const skipPhase = () => {
    if (phase === "work") {
      logSessionToSubject();
      setSessionCount((prev) => prev + 1);
      setPhase("break");
      setTimeLeft(BREAK_DURATION);
    } else {
      setPhase("work");
      setTimeLeft(WORK_DURATION);
    }
    setIsActive(false);
    setElapsedInSession(0);
  };

  // Subject management handlers
  const handleAddSubject = (subject: StudySubject) => {
    setSubjects((prev) => [...prev, subject]);
    if (!activeSubjectId) setActiveSubjectId(subject.id);
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (next.length === 0) {
        localStorage.removeItem("pomodoro-subjects");
      }
      return next;
    });
    if (activeSubjectId === id) {
      setActiveSubjectId(null);
    }
  };

  const handleSelectSubject = (id: string) => {
    // Log any elapsed time to current subject before switching
    if (activeSubjectId && activeSubjectId !== id && elapsedInSession > 0) {
      logSessionToSubject();
    }
    setActiveSubjectId(id);
  };

  const activeSubject = subjects.find((s) => s.id === activeSubjectId);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Theme colors
  const theme = useMemo(() => {
    if (phase === "work") {
      return {
        bg: "from-slate-950 via-slate-900 to-red-950",
        ring: "#f43f5e",
        accent: "text-rose-400",
        btnStart: "bg-rose-500 hover:bg-rose-400 shadow-rose-500/25",
        btnStop: "bg-amber-500 hover:bg-amber-400 shadow-amber-500/25",
        glow: "shadow-rose-500/20",
        dot: "bg-rose-400",
        dotInactive: "bg-slate-600",
      };
    }
    return {
      bg: "from-slate-950 via-slate-900 to-cyan-950",
      ring: "#22d3ee",
      accent: "text-cyan-400",
      btnStart: "bg-cyan-500 hover:bg-cyan-400 shadow-cyan-500/25",
      btnStop: "bg-amber-500 hover:bg-amber-400 shadow-amber-500/25",
      glow: "shadow-cyan-500/20",
      dot: "bg-cyan-400",
      dotInactive: "bg-slate-600",
    };
  }, [phase]);

  // Session dots (max 8 visible)
  const maxDots = 8;
  const dots = Array.from({ length: maxDots }, (_, i) => i < sessionCount);

  return (
    <div
      className={`flex items-center justify-center min-h-screen bg-linear-to-br ${theme.bg} transition-all duration-700 select-none`}
    >
      {/* Main timer area */}
      <div className="flex flex-col items-center gap-10 w-full max-w-sm px-6 py-10">
        {/* Phase label */}
        <div className="text-center">
          <h1 className="text-sm font-medium tracking-[0.3em] uppercase text-slate-400 mb-1">
            ポモドーロタイマー
          </h1>
          <p className={`text-xl font-semibold tracking-wide ${theme.accent}`}>
            {phase === "work" ? "作業時間" : "休憩時間"}
          </p>
          {/* Active subject indicator */}
          {activeSubject && phase === "work" && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeSubject.color }}
              />
              <span className="text-sm text-slate-400">
                {activeSubject.name}
              </span>
            </div>
          )}
        </div>

        {/* Circular timer */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <CircleProgress
            radius={128}
            stroke={6}
            progress={progress}
            color={
              activeSubject && phase === "work"
                ? activeSubject.color
                : theme.ring
            }
          />
          <div className="flex flex-col items-center z-10">
            <span className="text-6xl font-extralight tracking-tight text-white font-mono">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs text-slate-500 mt-2 tracking-widest uppercase">
              {phase === "work" ? "Focus" : "Break"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-5">
          {/* Reset */}
          <button
            onClick={resetTimer}
            className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all"
            aria-label="リセット"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 1 9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
              <path d="M3 22v-6h6" />
            </svg>
          </button>

          {/* Play / Pause */}
          <button
            onClick={toggleTimer}
            className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
              isActive ? theme.btnStop : theme.btnStart
            }`}
            aria-label={isActive ? "一時停止" : "開始"}
          >
            {isActive ? (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Skip */}
          <button
            onClick={skipPhase}
            className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all"
            aria-label="スキップ"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="5 4 15 12 5 20 5 4" />
              <line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>
        </div>

        {/* Session dots */}
        <div className="flex items-center gap-2">
          {dots.map((completed, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                completed ? theme.dot : theme.dotInactive
              }`}
            />
          ))}
          {sessionCount > 0 && (
            <span className="text-xs text-slate-500 ml-2">
              {sessionCount} セッション完了
            </span>
          )}
        </div>

        {/* Toggle panel button */}
        <button
          onClick={() => setShowPanel(!showPanel)}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform ${showPanel ? "rotate-180" : ""}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {showPanel ? "パネルを閉じる" : "学習記録を表示"}
        </button>

        {/* Study panel */}
        {showPanel && (
          <div className="w-full space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
            <SubjectManager
              subjects={subjects}
              activeSubjectId={activeSubjectId}
              onAddSubject={handleAddSubject}
              onDeleteSubject={handleDeleteSubject}
              onSelectSubject={handleSelectSubject}
            />
            <StudyProgress subjects={subjects} />
            <StudyCalendar subjects={subjects} />
          </div>
        )}

        {/* Duration info */}
        <div className="flex gap-8 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            <span>作業 25分</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>休憩 5分</span>
          </div>
        </div>
      </div>
    </div>
  );
}
