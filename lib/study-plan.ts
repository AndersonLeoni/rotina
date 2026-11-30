export type StudyCategory = "espanhol" | "cursodev" | "dio" | "projeto" | "lideranca";

export type StudyTask = {
  id: string;
  day: number;
  category: StudyCategory;
  title: string;
  minutes: number;
  focus: string;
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
  dio: { label: "DIO", short: "DIO", minutes: 60, color: "#68789B" },
  projeto: { label: "Projeto prático", short: "PROJ", minutes: 30, color: "#A36A36" },
  lideranca: { label: "Liderança e arquitetura", short: "LID", minutes: 60, color: "#6A7E5A" },
};

export const WEEKLY_STUDY_TARGET_MINUTES = 470;

export const STUDY_TASKS: StudyTask[] = [
  { id: "seg-espanhol-1", day: 0, category: "espanhol", title: "Espanhol — aula 1", minutes: 60, focus: "Aula completa do Espanhol de Verdade." },
  { id: "ter-cursodev-1", day: 1, category: "cursodev", title: "curso.dev /ia — aula e prática guiada", minutes: 60, focus: "Avançar no circuito atual; registrar dúvidas e conceitos." },
  { id: "qua-espanhol-2", day: 2, category: "espanhol", title: "Espanhol — aula 2", minutes: 60, focus: "Aula completa do Espanhol de Verdade." },
  { id: "qui-dio", day: 3, category: "dio", title: "DIO — Python e fundamentos", minutes: 60, focus: "Lógica, Python, Git ou APIs conforme a trilha." },
  { id: "sab-cursodev-2", day: 5, category: "cursodev", title: "curso.dev /ia — aula e prática guiada", minutes: 60, focus: "Avançar no circuito atual; registrar dúvidas e conceitos." },
  { id: "sab-projeto", day: 5, category: "projeto", title: "Projeto prático — Investigation Hub", minutes: 30, focus: "Aplicar uma ideia do conteúdo no projeto." },
  { id: "sab-espanhol-3", day: 5, category: "espanhol", title: "Espanhol — aula 3", minutes: 60, focus: "Aula completa do Espanhol de Verdade." },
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
];

export const COURSE_MILESTONES = [
  { id: "c1-agentes", circuit: 1, title: "Agentes de codificação e fundamentos práticos de LLMs" },
  { id: "c1-agents-skills", circuit: 1, title: "AGENTS.md, Skills e MCPs" },
  { id: "c2-linting", circuit: 2, title: "Linting, hooks e testes automatizados" },
  { id: "c2-guardrails", circuit: 2, title: "Permissões e guardrails" },
  { id: "c3-spec", circuit: 3, title: "Spec-Driven Development e Context Engineering" },
  { id: "c3-orquestracao", circuit: 3, title: "Progressive Disclosure, subagentes e orquestração" },
  { id: "c3-framework", circuit: 3, title: "Framework próprio de desenvolvimento com IA" },
  { id: "c4-sandbox", circuit: 4, title: "Sandboxing e mutation testing" },
  { id: "c4-observabilidade", circuit: 4, title: "Delegação autônoma e observabilidade em produção" },
] as const;

export const ROADMAP = [
  {
    period: "Meses 1–3",
    course: "Circuito 1: agentes, LLMs, AGENTS.md, Skills e MCPs",
    dio: "Lógica, Python básico, terminal e Git",
    leadership: "Papel do líder de IA; leitura de arquitetura",
    delivery: "Ambiente de desenvolvimento e primeiro agente",
  },
  {
    period: "Meses 4–6",
    course: "Circuito 2: linting, hooks, testes e permissões; iniciar Circuito 3 conforme avanço",
    dio: "Python: funções, estruturas, JSON e APIs",
    leadership: "Qualidade, revisão de código e decisões técnicas",
    delivery: "Agente com validações e integração simples",
  },
  {
    period: "Meses 7–9",
    course: "Circuito 3: Spec-Driven, Context Engineering, subagentes e orquestração",
    dio: "Git, APIs, testes e banco de dados conforme lacunas",
    leadership: "Governança, LGPD, risco, métricas e ROI",
    delivery: "Protótipo do Investigation Hub com documentação",
  },
  {
    period: "Meses 10–12",
    course: "Circuito 4: sandboxing, mutation testing, delegação e observabilidade, se disponível/compatível com o ritmo",
    dio: "Consolidar fundamentos e autonomia para ler/revisar código",
    leadership: "Gestão de adoção, pessoas e apresentação executiva",
    delivery: "Demonstração controlada, avaliação e business case",
  },
] as const;
