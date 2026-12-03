import { describe, expect, it } from "vitest";
import { countTrackCheckIns, COURSE_TRAILS, getStageIndexBeforeTask, type TrailWeeks } from "../lib/course-tracks";
import { CATEGORIES, STUDY_TASKS } from "../lib/study-plan";

describe("trilhas derivadas dos check-ins", () => {
  it("avança uma etapa de Espanhol por tarefa concluída e recua ao desfazer o check-in", () => {
    const weeks: TrailWeeks = {
      "2026-12-07": { tasks: { "seg-espanhol-1": { done: true } } },
    };

    expect(countTrackCheckIns(weeks, "espanhol")).toBe(1);
    expect(getStageIndexBeforeTask(weeks, "espanhol", "2026-12-07", 2, "qua-espanhol-2")).toBe(1);

    weeks["2026-12-07"].tasks!["seg-espanhol-1"] = { done: false };
    expect(countTrackCheckIns(weeks, "espanhol")).toBe(0);
    expect(getStageIndexBeforeTask(weeks, "espanhol", "2026-12-07", 2, "qua-espanhol-2")).toBe(0);
  });

  it("mantém os dois marcos curso.dev concluídos pela referência e soma os check-ins posteriores", () => {
    expect(COURSE_TRAILS.cursodev.initialCompleted).toBe(2);
    const weeks: TrailWeeks = { "2026-12-07": { tasks: { "ter-cursodev-1": { done: true } } } };
    expect(getStageIndexBeforeTask(weeks, "cursodev", "2026-12-07", 5, "sab-cursodev-2")).toBe(3);
  });

  it("preserva a carga semanal de 7h50 e as parcelas planejadas", () => {
    expect(STUDY_TASKS.reduce((total, task) => total + task.minutes, 0)).toBe(470);
    expect(CATEGORIES.espanhol.minutes).toBe(200);
    expect(CATEGORIES.cursodev.minutes).toBe(120);
    expect(CATEGORIES.dio.minutes).toBe(60);
    expect(CATEGORIES.projeto.minutes).toBe(30);
    expect(CATEGORIES.lideranca.minutes).toBe(60);
  });
});
