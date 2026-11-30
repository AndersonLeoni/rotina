import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ActivityKey } from "@/lib/study-plan";

const STORAGE_KEY = "ritmo.tracker.v1";

export type TaskProgress = { done: boolean; notes: string };
export type DailyCheckIn = { activities: Partial<Record<ActivityKey, boolean>>; notes: string };
export type CourseProgress = {
  status: "Não iniciado" | "Em andamento" | "Concluído";
  startedAt: string;
  completedAt: string;
  minutes: string;
  notes: string;
};
export type WeekProgress = {
  tasks: Record<string, TaskProgress>;
  checkIns: Record<string, DailyCheckIn>;
  weeklyReview: string;
};
type TrackerData = {
  weeks: Record<string, WeekProgress>;
  course: Record<string, CourseProgress>;
};

const EMPTY_DATA: TrackerData = { weeks: {}, course: {} };
const EMPTY_WEEK: WeekProgress = { tasks: {}, checkIns: {}, weeklyReview: "" };
const EMPTY_COURSE: CourseProgress = { status: "Não iniciado", startedAt: "", completedAt: "", minutes: "", notes: "" };

type TrackerContextValue = {
  hydrated: boolean;
  storageReady: boolean;
  loadError: string | null;
  saveStatus: "idle" | "saving" | "saved" | "error";
  getWeek: (weekKey: string) => WeekProgress;
  getCourse: (milestoneId: string) => CourseProgress;
  setTaskDone: (weekKey: string, taskId: string, done: boolean) => void;
  setTaskNotes: (weekKey: string, taskId: string, notes: string) => void;
  setActivity: (weekKey: string, dateKey: string, activity: ActivityKey, checked: boolean) => void;
  setCheckInNotes: (weekKey: string, dateKey: string, notes: string) => void;
  setWeeklyReview: (weekKey: string, notes: string) => void;
  updateCourse: (milestoneId: string, change: Partial<CourseProgress>) => void;
};

const TrackerContext = createContext<TrackerContextValue | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TrackerData>(EMPTY_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const writeQueue = useRef<Promise<void>>(Promise.resolve());
  const writeRevision = useRef(0);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!mounted || !saved) return;
        const parsed = JSON.parse(saved) as Partial<TrackerData>;
        if (parsed && typeof parsed === "object") {
          setData({
            weeks: parsed.weeks && typeof parsed.weeks === "object" ? parsed.weeks : {},
            course: parsed.course && typeof parsed.course === "object" ? parsed.course : {},
          });
        }
      })
      .catch(() => {
        if (mounted) setLoadError("Não foi possível ler os registros locais. Feche e abra o app para tentar novamente; a edição está bloqueada para proteger seus dados.");
      })
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || loadError) return;
    const snapshot = JSON.stringify(data);
    const revision = ++writeRevision.current;
    setSaveStatus("saving");
    const pendingWrite = writeQueue.current
      .catch(() => undefined)
      .then(() => AsyncStorage.setItem(STORAGE_KEY, snapshot));
    writeQueue.current = pendingWrite.catch(() => undefined);
    pendingWrite.then(
      () => { if (revision === writeRevision.current) setSaveStatus("saved"); },
      () => { if (revision === writeRevision.current) setSaveStatus("error"); },
    );
  }, [data, hydrated, loadError]);

  const getWeek = useCallback((weekKey: string) => data.weeks[weekKey] ?? EMPTY_WEEK, [data.weeks]);
  const getCourse = useCallback((milestoneId: string) => data.course[milestoneId] ?? EMPTY_COURSE, [data.course]);

  const updateWeek = useCallback((weekKey: string, updater: (week: WeekProgress) => WeekProgress) => {
    setSaveStatus("saving");
    setData((current) => ({
      ...current,
      weeks: { ...current.weeks, [weekKey]: updater(current.weeks[weekKey] ?? EMPTY_WEEK) },
    }));
  }, []);

  const setTaskDone = useCallback((weekKey: string, taskId: string, done: boolean) => {
    updateWeek(weekKey, (week) => ({
      ...week,
      tasks: { ...week.tasks, [taskId]: { ...(week.tasks[taskId] ?? { done: false, notes: "" }), done } },
    }));
  }, [updateWeek]);

  const setTaskNotes = useCallback((weekKey: string, taskId: string, notes: string) => {
    updateWeek(weekKey, (week) => ({
      ...week,
      tasks: { ...week.tasks, [taskId]: { ...(week.tasks[taskId] ?? { done: false, notes: "" }), notes } },
    }));
  }, [updateWeek]);

  const setActivity = useCallback((weekKey: string, dateKey: string, activity: ActivityKey, checked: boolean) => {
    updateWeek(weekKey, (week) => {
      const checkIn = week.checkIns[dateKey] ?? { activities: {}, notes: "" };
      return {
        ...week,
        checkIns: { ...week.checkIns, [dateKey]: { ...checkIn, activities: { ...checkIn.activities, [activity]: checked } } },
      };
    });
  }, [updateWeek]);

  const setCheckInNotes = useCallback((weekKey: string, dateKey: string, notes: string) => {
    updateWeek(weekKey, (week) => {
      const checkIn = week.checkIns[dateKey] ?? { activities: {}, notes: "" };
      return { ...week, checkIns: { ...week.checkIns, [dateKey]: { ...checkIn, notes } } };
    });
  }, [updateWeek]);

  const setWeeklyReview = useCallback((weekKey: string, notes: string) => {
    updateWeek(weekKey, (week) => ({ ...week, weeklyReview: notes }));
  }, [updateWeek]);

  const updateCourse = useCallback((milestoneId: string, change: Partial<CourseProgress>) => {
    setSaveStatus("saving");
    setData((current) => ({
      ...current,
      course: { ...current.course, [milestoneId]: { ...EMPTY_COURSE, ...current.course[milestoneId], ...change } },
    }));
  }, []);

  const value = useMemo<TrackerContextValue>(() => ({
    hydrated, storageReady: hydrated && !loadError, loadError, saveStatus,
    getWeek, getCourse, setTaskDone, setTaskNotes, setActivity, setCheckInNotes, setWeeklyReview, updateCourse,
  }), [hydrated, loadError, saveStatus, getWeek, getCourse, setTaskDone, setTaskNotes, setActivity, setCheckInNotes, setWeeklyReview, updateCourse]);

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker() {
  const context = useContext(TrackerContext);
  if (!context) throw new Error("useTracker deve ser usado dentro de TrackerProvider.");
  return context;
}

export function getWeekKey(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
}

export function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function dateForDay(weekKey: string, dayIndex: number) {
  const [year, month, day] = weekKey.split("-").map(Number);
  return new Date(year, month - 1, day + dayIndex);
}

export function addWeeks(date: Date, amount: number) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + amount * 7);
  return result;
}

export function formatWeekRange(weekKey: string) {
  const start = dateForDay(weekKey, 0);
  const end = dateForDay(weekKey, 6);
  const monthShort = (value: Date) => value.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${monthShort(end)} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${monthShort(start)} – ${end.getDate()} ${monthShort(end)} ${end.getFullYear()}`;
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours && remainder) return `${hours}h${String(remainder).padStart(2, "0")}`;
  if (hours) return `${hours}h`;
  return `${minutes} min`;
}
