import { describe, expect, it } from "vitest";
import { calculateGamification, type GamificationSource } from "../lib/gamification";

const emptySource = (): GamificationSource => ({ weeks: {}, habits: [], habitLogs: {}, books: [] });

describe("gamificação e biblioteca multimídia", () => {
  it("mantém os coeficientes de XP e preserva conquistas baseadas em livros", () => {
    const source = emptySource();
    source.weeks = { "2026-01-05": { tasks: { "study-task": { done: true } } } };
    source.habits = [{ id: "water" }];
    source.habitLogs = { "2026-01-05": { water: true } };
    source.books = [
      { type: "Livro", status: "Concluído" },
      { type: "Série", status: "Concluído" },
      { type: "Filme", status: "Em andamento" },
    ];

    const stats = calculateGamification(source);
    const firstBookAchievement = stats.achievements.find((achievement) => achievement.id === "book-1");
    const fiveBooksAchievement = stats.achievements.find((achievement) => achievement.id === "books-5");

    expect(stats.totalXp).toBe(120);
    expect(stats.completedBooks).toBe(1);
    expect(firstBookAchievement).toMatchObject({ title: "Leitor em ação", description: "Conclua seu primeiro livro.", icon: "book-check", unlocked: true });
    expect(fiveBooksAchievement).toMatchObject({ title: "Biblioteca viva", description: "Conclua 5 livros.", icon: "bookshelf", unlocked: false });
  });

  it("mantém livros legados sem tipo como livros e não confunde outras mídias com livros", () => {
    const source = emptySource();
    source.books = [
      { status: "Concluído" },
      { type: "Podcast", status: "Concluído" },
    ];

    const stats = calculateGamification(source);
    const firstBookAchievement = stats.achievements.find((achievement) => achievement.id === "book-1");

    expect(stats.totalXp).toBe(100);
    expect(stats.completedBooks).toBe(1);
    expect(firstBookAchievement?.unlocked).toBe(true);
  });
});
