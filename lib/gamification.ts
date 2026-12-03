export type GamificationSource = {
  weeks: Record<string, { tasks?: Record<string, { done?: boolean }> }>;
  habits: { id: string }[];
  habitLogs: Record<string, Record<string, boolean>>;
  books: { status: string; type?: string }[];
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
};

export type GamificationStats = {
  totalXp: number;
  level: number;
  xpInLevel: number;
  levelProgress: number;
  studyCompletions: number;
  habitCompletions: number;
  completedBooks: number;
  streakDays: number;
  achievements: Achievement[];
  unlockedAchievements: number;
};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function calculateGamification(source: GamificationSource): GamificationStats {
  const studyCompletions = Object.values(source.weeks).reduce((total, week) =>
    total + Object.values(week.tasks ?? {}).filter((task) => task.done === true).length, 0);
  const habitIds = new Set(source.habits.map((habit) => habit.id));
  const habitDates = new Set<string>();
  let habitCompletions = 0;
  for (const [day, log] of Object.entries(source.habitLogs)) {
    let completedThatDay = false;
    for (const [habitId, completed] of Object.entries(log)) {
      if (completed && habitIds.has(habitId)) {
        habitCompletions += 1;
        completedThatDay = true;
      }
    }
    if (completedThatDay) habitDates.add(day);
  }
  const completedMedia = source.books.filter((book) => book.status === "Concluído").length;
  const completedBooks = source.books.filter((book) => book.status === "Concluído" && (!book.type || book.type === "Livro")).length;
  const totalXp = studyCompletions * 10 + habitCompletions * 10 + completedMedia * 50;
  const level = Math.floor(totalXp / 100) + 1;
  const xpInLevel = totalXp % 100;

  const today = new Date();
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!habitDates.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streakDays = 0;
  while (habitDates.has(dateKey(cursor)) && streakDays < 3650) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const achievements: Achievement[] = [
    { id: "first-habit", title: "Primeiro passo", description: "Registre seu primeiro hábito.", icon: "leaf", unlocked: habitCompletions >= 1 },
    { id: "streak-3", title: "Em ritmo", description: "Mantenha uma sequência de 3 dias.", icon: "fire", unlocked: streakDays >= 3 },
    { id: "streak-7", title: "Semana de ouro", description: "Mantenha uma sequência de 7 dias.", icon: "calendar-star", unlocked: streakDays >= 7 },
    { id: "book-1", title: "Leitor em ação", description: "Conclua seu primeiro livro.", icon: "book-check", unlocked: completedBooks >= 1 },
    { id: "books-5", title: "Biblioteca viva", description: "Conclua 5 livros.", icon: "bookshelf", unlocked: completedBooks >= 5 },
    { id: "level-5", title: "Nível 5", description: "Alcance 400 XP.", icon: "trophy-award", unlocked: level >= 5 },
  ];
  return {
    totalXp,
    level,
    xpInLevel,
    levelProgress: xpInLevel,
    studyCompletions,
    habitCompletions,
    completedBooks,
    streakDays,
    achievements,
    unlockedAchievements: achievements.filter((achievement) => achievement.unlocked).length,
  };
}
