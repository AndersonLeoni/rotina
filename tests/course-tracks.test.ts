import { describe, expect, it } from "vitest";
import { countTrackCheckIns, COURSE_TRAILS, getStageIndexBeforeTask, type TrailWeeks } from "../lib/course-tracks";
import { CATEGORIES, STUDY_TASKS } from "../lib/study-plan";

describe("trilhas derivadas dos check-ins", () => {
  it("mantém a primeira aula de Espanhol concluída e apresenta separação silábica como próxima", () => {
    expect(COURSE_TRAILS.espanhol.initialCompleted).toBe(1);
    expect(COURSE_TRAILS.espanhol.stages[COURSE_TRAILS.espanhol.initialCompleted].title).toBe("Separação silábica");
    expect(COURSE_TRAILS.espanhol.stages[0].title).toBe("Minha próxima aula: sílaba tônica e acentuação");
  });

  it("avança uma etapa de Espanhol por tarefa concluída e recua ao desfazer o check-in", () => {
    const weeks: TrailWeeks = {
      "2026-12-07": { tasks: { "seg-espanhol-1": { done: true } } },
    };

    expect(countTrackCheckIns(weeks, "espanhol")).toBe(1);
    expect(getStageIndexBeforeTask(weeks, "espanhol", "2026-12-07", 2, "qua-espanhol-2")).toBe(2);

    weeks["2026-12-07"].tasks!["seg-espanhol-1"] = { done: false };
    expect(countTrackCheckIns(weeks, "espanhol")).toBe(0);
    expect(getStageIndexBeforeTask(weeks, "espanhol", "2026-12-07", 2, "qua-espanhol-2")).toBe(1);
  });

  it("mantém os dois primeiros marcos curso.dev concluídos e deixa o Desafio como próxima etapa pendente", () => {
    expect(COURSE_TRAILS.cursodev.initialCompleted).toBe(2);
    expect(COURSE_TRAILS.cursodev.stages[2].title).toBe("Impactando uma pessoa (Desafio)");
    const weeks: TrailWeeks = { "2026-12-07": { tasks: { "ter-cursodev-1": { done: true } } } };
    expect(getStageIndexBeforeTask(weeks, "cursodev", "2026-12-07", 5, "sab-cursodev-2")).toBe(3);
  });

  it("mantém a carga semanal de 8h20 e as parcelas do novo cronograma", () => {
    expect(STUDY_TASKS.reduce((total, task) => total + task.minutes, 0)).toBe(500);
    expect(CATEGORIES.espanhol.minutes).toBe(200);
    expect(CATEGORIES.cursodev.minutes).toBe(120);
    expect(CATEGORIES.dio.minutes).toBe(120);
    expect(CATEGORIES.projeto.minutes).toBe(0);
    expect(CATEGORIES.lideranca.minutes).toBe(60);
  });
});
