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
  dio: { label: "Python · DIO", short: "PY", minutes: 60, color: "#68789B" },
  projeto: { label: "Projeto prático", short: "PROJ", minutes: 30, color: "#A36A36" },
  lideranca: { label: "Liderança e arquitetura", short: "LID", minutes: 60, color: "#6A7E5A" },
};

export const WEEKLY_STUDY_TARGET_MINUTES = 470;

export const STUDY_TASKS: StudyTask[] = [
  { id: "seg-espanhol-1", day: 0, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "ter-cursodev-1", day: 1, category: "cursodev", trackKey: "cursodev", title: "curso.dev — etapa da trilha", minutes: 60, focus: "Avance pelo roadmap oficial disponível e registre dúvidas e conceitos." },
  { id: "qua-espanhol-2", day: 2, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "qui-dio", day: 3, category: "dio", trackKey: "python", title: "Python · DIO — etapa da trilha", minutes: 60, focus: "Avance na formação de Python e registre dúvidas ou testes nas notas." },
  { id: "sab-cursodev-2", day: 5, category: "cursodev", trackKey: "cursodev", title: "curso.dev — etapa da trilha", minutes: 60, focus: "Avance pelo roadmap oficial disponível e registre dúvidas e conceitos." },
  { id: "sab-projeto", day: 5, category: "projeto", title: "Projeto prático — Investigation Hub", minutes: 30, focus: "Aplicar uma ideia do conteúdo no projeto." },
  { id: "sab-espanhol-3", day: 5, category: "espanhol", trackKey: "espanhol", title: "Espanhol — etapa da trilha", minutes: 60, focus: "Estude a próxima etapa e registre dúvidas ou exemplos nas notas." },
  { id: "dom-lideranca", day: 6, category: "lideranca", title: "Liderança e arquitetura de IA", minutes: 60, focus: "Estudo de caso, decisão técnica e registro." },
  { id: "dom-espanhol-revisao", day: 6, category: "espanhol", title: "Espanhol — revisão", minutes: 20, focus: "Revisão leve do conteúdo da semana." },
];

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
