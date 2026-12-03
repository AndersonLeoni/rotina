import { STUDY_TASKS, type StudyTrackKey } from "./study-plan";

export type CourseTrailStage = {
  id: string;
  title: string;
  detail?: string;
  group?: string;
  xp?: number;
};

export type CourseTrail = {
  key: StudyTrackKey;
  label: string;
  color: string;
  icon: string;
  initialCompleted: number;
  stages: CourseTrailStage[];
};

export type TrailWeeks = Record<string, { tasks?: Record<string, { done?: boolean }> }>;

export const COURSE_TRAILS: Record<StudyTrackKey, CourseTrail> = {
  espanhol: {
    key: "espanhol",
    label: "Espanhol",
    color: "#55D8B6",
    icon: "translate",
    initialCompleted: 1,
    stages: [
      { id: "es-silaba-tonica", title: "Minha próxima aula: sílaba tônica e acentuação" },
      { id: "es-separacao-silabica", title: "Separação silábica" },
      { id: "es-modulo-03-aula-1", title: "Módulo 03 — aula -1 introdução" },
      { id: "es-saludos", title: "Saludos e presentaciones" },
      { id: "es-biografia", title: "Biografia" },
      { id: "es-familia", title: "Família" },
      { id: "es-rotina", title: "Rotina diária" },
      { id: "es-aspectos-fisicos", title: "Aspectos físicos" },
    ],
  },
  python: {
    key: "python",
    label: "Python · DIO",
    color: "#A58BFF",
    icon: "language-python",
    initialCompleted: 0,
    stages: [
      { id: "py-ambiente", title: "Ambiente de desenvolvimento" },
      { id: "py-configuracao", title: "Configuração do ambiente" },
      { id: "py-primeiro-programa", title: "Primeiro programa" },
    ],
  },
  cursodev: {
    key: "cursodev",
    label: "curso.dev /IA",
    color: "#43C7F1",
    icon: "head-cog-outline",
    initialCompleted: 2,
    stages: [
      { id: "cd-c1-v1-github", title: "GitHub e Repositório: onde tudo começa", group: "Circuito 1 · Volta 1" },
      { id: "cd-c1-v1-ambiente", title: "Ambiente de Desenvolvimento (+História)", group: "Circuito 1 · Volta 1" },
      { id: "cd-c1-v1-pessoa", title: "Impactando uma pessoa (Desafio)", group: "Circuito 1 · Volta 1", xp: 30 },
      { id: "cd-c1-v1-deploy", title: "Deploy em Produção", group: "Circuito 1 · Volta 1", xp: 15 },
      { id: "cd-c1-v2-memoria", title: 'Dando "memória" aos Agentes', group: "Circuito 1 · Volta 2", xp: 5 },
      { id: "cd-c1-v2-olhos", title: 'Dando "olhos" aos Agentes', group: "Circuito 1 · Volta 2", xp: 15 },
      { id: "cd-c1-v2-inteligencia", title: 'Dando "mais inteligência" aos Agentes', group: "Circuito 1 · Volta 2", xp: 20 },
      { id: "cd-c1-v2-chegada", title: "Linha de chegada", group: "Circuito 1 · Volta 2", xp: 50 },
      { id: "cd-c2-v1-guardrails", title: "Guardrails: Lógica e Formatação", group: "Circuito 2 · Volta 1", xp: 10 },
      { id: "cd-c2-v1-quality-local", title: "Quality Gate (local)", group: "Circuito 2 · Volta 1", xp: 15 },
      { id: "cd-c2-v1-quality-remoto", title: "Quality Gate (remoto)", group: "Circuito 2 · Volta 1", xp: 30 },
    ],
  },
};

export const TRAIL_ORDER: StudyTrackKey[] = ["espanhol", "python", "cursodev"];

export function countTrackCheckIns(weeks: TrailWeeks, key: StudyTrackKey) {
  const trackTaskIds = STUDY_TASKS.filter((task) => task.trackKey === key).map((task) => task.id);
  return Object.values(weeks).reduce((total, week) =>
    total + trackTaskIds.filter((id) => week.tasks?.[id]?.done === true).length, 0);
}

export function getStageIndexBeforeTask(
  weeks: TrailWeeks,
  key: StudyTrackKey,
  weekKey: string,
  day: number,
  taskId: string,
) {
  const trail = COURSE_TRAILS[key];
  const targetIndex = STUDY_TASKS.findIndex((task) => task.id === taskId);
  let sessionsBefore = 0;
  const orderedWeeks = Object.entries(weeks).sort(([a], [b]) => a.localeCompare(b));

  for (const [savedWeekKey, week] of orderedWeeks) {
    if (savedWeekKey > weekKey) break;
    for (let index = 0; index < STUDY_TASKS.length; index += 1) {
      const task = STUDY_TASKS[index];
      if (task.trackKey !== key) continue;
      if (savedWeekKey === weekKey && (task.day > day || (task.day === day && index >= targetIndex))) break;
      if (week.tasks?.[task.id]?.done === true) sessionsBefore += 1;
    }
  }

  return trail.initialCompleted + sessionsBefore;
}
