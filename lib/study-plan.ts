export type StudyCategory = "espanhol" | "cursodev" | "dio" | "projeto" | "lideranca";

export type StudyTrackKey = "espanhol" | "cursodev" | "python";

export type StudyTask = {
  id: string;
  day: number;
  category: StudyCategory;
  title: string;
  minutes: number;
  focus: string;
  trackKey?: StudyTrackKey;
  historyOnly?: boolean;
};

export const DAYS = [
  { short: "SEG", name: "Segunda-feira", compact: "Seg" },
  { short: "TER", name: "Terça-feira", compact: "Ter" },
  { short: "QUA", name: "Quarta-feira", compact: "Qua" },
  { short: "QUI", name: "Quinta-feira", compact: "Qui" },
  { short: "SEX", name: "Sexta-feira", compact: "Sex" },
  { short: "SÁB", name: "Sábado", compact: "Sáb" },
  { short: "DOM", name: "Domingo", compact: "Dom" },
] as const;

export const CATEGORIES: Record<StudyCategory, { label: string; short: string; minutes: number; color: string }> = {
  espanhol: { label: "Espanhol", short: "ES", minutes: 200, color: "#D66B54" },
  cursodev: { label: "curso.dev", short: "DEV", minutes: 120, color: "#3F7779" },
  dio: { label: "Python · DIO", short: "PY", minutes: 120, color: "#68789B" },
  projeto: { label: "Projeto prático · histórico", short: "PROJ", minutes: 0, color: "#A36A36" },
  lideranca: { label: "Liderança e arquitetura", short: "LID", minutes: 60, color: "#6A7E5A" },
};

export const WEEKLY_STUDY_TARGET_MINUTES = 500;

// Tarefas atuais da grade recorrente. Os IDs existentes são mantidos sempre que a atividade permanece.
export const STUDY_TASKS: StudyTask[] = [
  { id: "seg-espanhol-1", day: 0, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "ter-cursodev-1", day: 1, category: "cursodev", trackKey: "cursodev", title: "curso.dev — etapa da trilha", minutes: 60, focus: "Avance pelo roadmap oficial disponível; desenvolva o Investigation Hub dentro desta sessão, sem contar esse tempo outra vez." },
  { id: "qua-espanhol-2", day: 2, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "qui-dio", day: 3, category: "dio", trackKey: "python", title: "Python · DIO — aula e conteúdo", minutes: 60, focus: "Avance na próxima etapa da formação; use este bloco também para desenvolver o Investigation Hub, sem contabilizar tempo adicional." },
  { id: "sab-cursodev-2", day: 5, category: "cursodev", trackKey: "cursodev", title: "curso.dev — etapa da trilha", minutes: 60, focus: "Avance pelo roadmap oficial disponível; desenvolva o Investigation Hub dentro desta sessão, sem contar esse tempo outra vez." },
  { id: "sab-python-pratica", day: 5, category: "dio", title: "Python · prática e exercícios", minutes: 60, focus: "Pratique os conceitos de Python e desenvolva o Investigation Hub neste bloco; não some um tempo separado para o projeto." },
  { id: "sab-espanhol-3", day: 5, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "dom-lideranca", day: 6, category: "lideranca", title: "Liderança e arquitetura de IA", minutes: 60, focus: "Estudo de caso, decisão técnica e registro." },
  { id: "dom-espanhol-revisao", day: 6, category: "espanhol", title: "Espanhol — revisão", minutes: 20, focus: "Revisão leve do conteúdo da semana." },
];

// Mantém editáveis check-ins e notas da antiga sessão, mas ela não integra a nova meta semanal.
export const LEGACY_STUDY_TASKS: StudyTask[] = [
  { id: "sab-projeto", day: 5, category: "projeto", title: "Projeto prático — Investigation Hub", minutes: 30, focus: "Registro da grade anterior. A atividade agora deve ser desenvolvida dentro de uma sessão de curso.dev ou Python.", historyOnly: true },
];

type SavedTask = { done?: boolean; notes?: string };

export function getStudyTasksForDay(day: number, savedTasks: Record<string, SavedTask> = {}) {
  const scheduled = STUDY_TASKS.filter((task) => task.day === day);
  const historical = LEGACY_STUDY_TASKS.filter((task) => task.day === day && Boolean(savedTasks[task.id]?.done || savedTasks[task.id]?.notes?.trim()));
  return [...scheduled, ...historical];
}

export type ActivityKey = "swim" | "training" | "strength" | "recovery";

export const ACTIVITIES: Record<ActivityKey, { label: string; icon: string }> = {
  swim: { label: "Natação", icon: "waves" },
  training: { label: "Corrida / bike / treino", icon: "bike" },
  strength: { label: "Fortalecimento", icon: "dumbbell" },
  recovery: { label: "Recuperação", icon: "heart-pulse" },
};

// Agenda de treinos reproduzida da planilha como referência, não como orientação de carga.
export const TRAINING_HINTS = [
  "Natação pela manhã; fortalecimento curto à noite.",
  "Treino de triathlon à noite.",
  "Natação no almoço; treino à noite.",
  "Treino conforme a planilha do treinador.",
  "Fortalecimento e descanso dos estudos.",
  "Aula presencial de Educação Física.",
  "Treino longo de triathlon.",
] as const;
