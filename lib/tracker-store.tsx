import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ActivityKey } from "@/lib/study-plan";
import { calculateGamification, type GamificationStats } from "@/lib/gamification";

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
export type Habit = {
  id: string;
  name: string;
  icon: string;
  color: string;
  targetDays: number[];
  createdAt: string;
  active: boolean;
};
export type LibraryType = "Livro" | "Série" | "Filme" | "Podcast";
export type LibraryStatus = "Na lista" | "Em andamento" | "Pausado" | "Concluído";
export type LibraryItem = {
  id: string;
  type: LibraryType;
  title: string;
  author: string;
  startedAt: string;
  finishedAt: string;
  status: LibraryStatus;
  notes: string;
  coverUri: string;
  createdAt: string;
};
export type ReadingBook = LibraryItem;
export type LifeStage = "Agora–12 meses" | "1–3 anos" | "3–5 anos" | "5+ anos";
export type LifeArea = "Carreira e formação" | "Saúde e bem-estar" | "Finanças" | "Vida pessoal e projetos";
export type LifeGoal = { id: string; stage: LifeStage; area: LifeArea; title: string; deadline: string; resources: string; notes: string; status: "Planejado" | "Em andamento" | "Concluído"; };

type TrackerData = {
  weeks: Record<string, WeekProgress>;
  course: Record<string, CourseProgress>;
  habits: Habit[];
  habitLogs: Record<string, Record<string, boolean>>;
  books: ReadingBook[];
  lifeGoals: LifeGoal[];
};

type HabitDraft = Omit<Habit, "createdAt" | "active"> & { createdAt?: string; active?: boolean };
type BookDraft = Omit<ReadingBook, "createdAt"> & { createdAt?: string };
type LifeGoalDraft = LifeGoal;

const EMPTY_DATA: TrackerData = { weeks: {}, course: {}, habits: [], habitLogs: {}, books: [], lifeGoals: [] };
const EMPTY_WEEK: WeekProgress = { tasks: {}, checkIns: {}, weeklyReview: "" };
const EMPTY_COURSE: CourseProgress = { status: "Não iniciado", startedAt: "", completedAt: "", minutes: "", notes: "" };
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);

type TrackerContextValue = {
  hydrated: boolean;
  storageReady: boolean;
  loadError: string | null;
  saveStatus: "idle" | "saving" | "saved" | "error";
  weeks: Record<string, WeekProgress>;
  habits: Habit[];
  habitLogs: Record<string, Record<string, boolean>>;
  books: ReadingBook[];
  lifeGoals: LifeGoal[];
  gameStats: GamificationStats;
  getWeek: (weekKey: string) => WeekProgress;
  getCourse: (milestoneId: string) => CourseProgress;
  setTaskDone: (weekKey: string, taskId: string, done: boolean) => void;
  setTaskNotes: (weekKey: string, taskId: string, notes: string) => void;
  setActivity: (weekKey: string, dateKey: string, activity: ActivityKey, checked: boolean) => void;
  setCheckInNotes: (weekKey: string, dateKey: string, notes: string) => void;
  setWeeklyReview: (weekKey: string, notes: string) => void;
  updateCourse: (milestoneId: string, change: Partial<CourseProgress>) => void;
  addHabit: (habit: HabitDraft) => void;
  updateHabit: (habitId: string, change: Partial<Habit>) => void;
  removeHabit: (habitId: string) => void;
  setHabitDone: (dateKey: string, habitId: string, done: boolean) => void;
  addBook: (book: BookDraft) => void;
  updateBook: (bookId: string, change: Partial<ReadingBook>) => void;
  removeBook: (bookId: string) => void;
  addLifeGoal: (goal: LifeGoalDraft) => void;
  updateLifeGoal: (goalId: string, change: Partial<LifeGoal>) => void;
  removeLifeGoal: (goalId: string) => void;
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
        const parsed: unknown = JSON.parse(saved);
        if (!isRecord(parsed)) return;
        const habitLogs = isRecord(parsed.habitLogs) ? parsed.habitLogs : {};
        const validHabitLogs: Record<string, Record<string, boolean>> = {};
        for (const [dateKey, value] of Object.entries(habitLogs)) {
          if (!isRecord(value)) continue;
          validHabitLogs[dateKey] = Object.fromEntries(Object.entries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === "boolean"));
        }
        const savedBooks = Array.isArray(parsed.books) ? parsed.books as Array<Omit<Partial<ReadingBook>, "status"> & { status?: string }> : [];
        const validTypes: string[] = ["Livro", "Série", "Filme", "Podcast"];
        const validStatuses: string[] = ["Na lista", "Em andamento", "Pausado", "Concluído"];
        const migratedBooks = savedBooks.map((book, index): ReadingBook => ({
          id: book.id ?? `legacy-book-${index}`,
          type: validTypes.includes(book.type ?? "") ? book.type as ReadingBook["type"] : "Livro",
          title: book.title ?? "Sem título",
          author: book.author ?? "",
          startedAt: book.startedAt ?? "",
          finishedAt: book.finishedAt ?? "",
          status: book.status === "Lendo" ? "Em andamento" : validStatuses.includes(book.status ?? "") ? book.status as ReadingBook["status"] : "Em andamento",
          notes: book.notes ?? "",
          coverUri: book.coverUri ?? "",
          createdAt: book.createdAt ?? new Date().toISOString(),
        }));
        setData({
          weeks: isRecord(parsed.weeks) ? parsed.weeks as Record<string, WeekProgress> : {},
          course: isRecord(parsed.course) ? parsed.course as Record<string, CourseProgress> : {},
          habits: Array.isArray(parsed.habits) ? parsed.habits as Habit[] : [],
          habitLogs: validHabitLogs,
          books: migratedBooks,
          lifeGoals: Array.isArray(parsed.lifeGoals) ? parsed.lifeGoals as LifeGoal[] : [],
        });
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

  const addHabit = useCallback((habit: HabitDraft) => {
    setData((current) => ({
      ...current,
      habits: [...current.habits, { ...habit, createdAt: habit.createdAt ?? new Date().toISOString(), active: habit.active ?? true }],
    }));
    setSaveStatus("saving");
  }, []);

  const updateHabit = useCallback((habitId: string, change: Partial<Habit>) => {
    setData((current) => ({ ...current, habits: current.habits.map((habit) => habit.id === habitId ? { ...habit, ...change } : habit) }));
    setSaveStatus("saving");
  }, []);

  const removeHabit = useCallback((habitId: string) => {
    setData((current) => {
      const habitLogs = Object.fromEntries(Object.entries(current.habitLogs).map(([dateKey, log]) => {
        const next = { ...log };
        delete next[habitId];
        return [dateKey, next];
      }));
      return { ...current, habits: current.habits.filter((habit) => habit.id !== habitId), habitLogs };
    });
    setSaveStatus("saving");
  }, []);

  const setHabitDone = useCallback((dateKey: string, habitId: string, done: boolean) => {
    setData((current) => {
      const dayLog = { ...(current.habitLogs[dateKey] ?? {}) };
      if (done) dayLog[habitId] = true;
      else delete dayLog[habitId];
      return { ...current, habitLogs: { ...current.habitLogs, [dateKey]: dayLog } };
    });
    setSaveStatus("saving");
  }, []);

  const addBook = useCallback((book: BookDraft) => {
    setData((current) => ({ ...current, books: [...current.books, { ...book, createdAt: book.createdAt ?? new Date().toISOString() }] }));
    setSaveStatus("saving");
  }, []);

  const updateBook = useCallback((bookId: string, change: Partial<ReadingBook>) => {
    setData((current) => ({ ...current, books: current.books.map((book) => book.id === bookId ? { ...book, ...change } : book) }));
    setSaveStatus("saving");
  }, []);

  const removeBook = useCallback((bookId: string) => {
    setData((current) => ({ ...current, books: current.books.filter((book) => book.id !== bookId) }));
    setSaveStatus("saving");
  }, []);

  const addLifeGoal = useCallback((goal: LifeGoalDraft) => {
    setData((current) => ({ ...current, lifeGoals: [...current.lifeGoals, goal] }));
    setSaveStatus("saving");
  }, []);

  const updateLifeGoal = useCallback((goalId: string, change: Partial<LifeGoal>) => {
    setData((current) => ({ ...current, lifeGoals: current.lifeGoals.map((goal) => goal.id === goalId ? { ...goal, ...change } : goal) }));
    setSaveStatus("saving");
  }, []);

  const removeLifeGoal = useCallback((goalId: string) => {
    setData((current) => ({ ...current, lifeGoals: current.lifeGoals.filter((goal) => goal.id !== goalId) }));
    setSaveStatus("saving");
  }, []);

  const gameStats = useMemo(() => calculateGamification(data), [data]);
  const value = useMemo<TrackerContextValue>(() => ({
    hydrated, storageReady: hydrated && !loadError, loadError, saveStatus, weeks: data.weeks,
    habits: data.habits, habitLogs: data.habitLogs, books: data.books, lifeGoals: data.lifeGoals, gameStats,
    getWeek, getCourse, setTaskDone, setTaskNotes, setActivity, setCheckInNotes, setWeeklyReview, updateCourse,
    addHabit, updateHabit, removeHabit, setHabitDone, addBook, updateBook, removeBook, addLifeGoal, updateLifeGoal, removeLifeGoal,
  }), [hydrated, loadError, saveStatus, data.weeks, data.habits, data.habitLogs, data.books, data.lifeGoals, gameStats, getWeek, getCourse,
    setTaskDone, setTaskNotes, setActivity, setCheckInNotes, setWeeklyReview, updateCourse,
    addHabit, updateHabit, removeHabit, setHabitDone, addBook, updateBook, removeBook, addLifeGoal, updateLifeGoal, removeLifeGoal]);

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
