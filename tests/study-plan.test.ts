import { describe, expect, it } from "vitest";
import { CATEGORIES, getStudyTasksForDay, LEGACY_STUDY_TASKS, STUDY_TASKS, WEEKLY_STUDY_TARGET_MINUTES } from "../lib/study-plan";

describe("grade semanal de estudos", () => {
  it("soma 8h20 sem criar um bloco separado de Projeto prático", () => {
    expect(WEEKLY_STUDY_TARGET_MINUTES).toBe(500);
    expect(STUDY_TASKS.reduce((total, task) => total + task.minutes, 0)).toBe(500);
    expect(STUDY_TASKS.some((task) => task.id === "sab-projeto")).toBe(false);
    expect(LEGACY_STUDY_TASKS.find((task) => task.id === "sab-projeto")?.historyOnly).toBe(true);
  });

  it("separa corretamente 3h20 de Espanhol, 2h de curso.dev, 2h de Python e 1h de Liderança", () => {
    expect(CATEGORIES.espanhol.minutes).toBe(200);
    expect(CATEGORIES.cursodev.minutes).toBe(120);
    expect(CATEGORIES.dio.minutes).toBe(120);
    expect(CATEGORIES.lideranca.minutes).toBe(60);
    expect(CATEGORIES.projeto.minutes).toBe(0);
    const pythonSessions = STUDY_TASKS.filter((task) => task.category === "dio");
    expect(pythonSessions.map(({ day, minutes }) => [day, minutes])).toEqual([[3, 60], [5, 60]]);
  });

  it("mostra as tarefas antigas de Projeto prático somente quando há check-in ou nota salva", () => {
    expect(getStudyTasksForDay(5).some((task) => task.historyOnly)).toBe(false);
    expect(getStudyTasksForDay(5, { "sab-projeto": { done: true } }).filter((task) => task.historyOnly).map((task) => task.id)).toEqual(["sab-projeto"]);
    expect(getStudyTasksForDay(5, { "sab-projeto": { notes: "Anotação antiga" } }).filter((task) => task.historyOnly).map((task) => task.id)).toEqual(["sab-projeto"]);
  });
});
