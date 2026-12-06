import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { AppPage, COLORS, CategorySummary, DayRail, EmptyState, InfoBanner, PageHeader, SectionTitle, StorageStatus, Surface, TaskCard, WeekSelector, WeeklyHero } from "@/components/ritmo-ui";
import { GamificationCard } from "@/components/gamification-card";
import { COURSE_TRAILS, getStageIndexBeforeTask } from "@/lib/course-tracks";
import { DAYS, getStudyTasksForDay, STUDY_TASKS, TRAINING_HINTS, WEEKLY_STUDY_TARGET_MINUTES, type StudyCategory, type StudyTask } from "@/lib/study-plan";
import { addWeeks, dateForDay, formatMinutes, getWeekKey, useTracker } from "@/lib/tracker-store";

export default function TodayScreen() {
  const { storageReady, loadError, weeks, getWeek, setTaskDone, setTaskNotes, gameStats } = useTracker();
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => (new Date().getDay() + 6) % 7);
  const weekKey = getWeekKey(anchorDate);
  const week = getWeek(weekKey);
  const selectedDate = dateForDay(weekKey, selectedDay);
  const scheduledDayTasks = STUDY_TASKS.filter((task) => task.day === selectedDay);
  const dayTasks = getStudyTasksForDay(selectedDay, week.tasks);
  const minutesByCategory: Record<StudyCategory, number> = { espanhol: 0, cursodev: 0, dio: 0, projeto: 0, lideranca: 0 };
  for (const task of STUDY_TASKS) if (week.tasks[task.id]?.done) minutesByCategory[task.category] += task.minutes;
  const completedMinutes = Object.values(minutesByCategory).reduce((sum, value) => sum + value, 0);
  const dateTitle = selectedDate.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const totalSelected = scheduledDayTasks.reduce((sum, task) => sum + task.minutes, 0);

  const taskForToday = (task: StudyTask): StudyTask => {
    if (task.historyOnly) {
      return {
        ...task,
        title: "Registro anterior · Projeto prático",
        focus: "Atividade da grade anterior. O check-in e as notas salvos foram preservados; o projeto agora entra nas sessões de curso.dev ou Python.",
      };
    }
    if (!task.trackKey) return task;
    const trail = COURSE_TRAILS[task.trackKey];
    const stageIndex = getStageIndexBeforeTask(weeks, task.trackKey, weekKey, task.day, task.id);
    const stage = trail.stages[stageIndex];
    if (!stage) {
      return {
        ...task,
        title: `${trail.label} · prática contínua`,
        focus: "As etapas compartilhadas já foram registradas. Use esta sessão para revisar ou praticar; novos módulos podem ser incluídos depois.",
      };
    }
    return {
      ...task,
      title: `${trail.label} · ${stage.title}`,
      focus: `Etapa ${stageIndex + 1} de ${trail.stages.length}. Ao concluir esta sessão e marcar o check-in, o próximo ponto acende no Roadmap.`,
    };
  };

  if (!storageReady) return <AppPage><PageHeader eyebrow="seu ritmo, dia a dia" title="Check-in" /><EmptyState icon={loadError ? "database-alert" : "database-sync-outline"} title={loadError ? "Registros indisponíveis" : "Carregando registros"} message={loadError ?? "Aguarde um instante enquanto seus dados locais são recuperados."} /></AppPage>;

  return (
    <AppPage>
      <PageHeader eyebrow="check-in diário de estudos" title="Check-in" subtitle="Espanhol, curso.dev e Python no mesmo plano semanal." />
      <StorageStatus />
      <WeekSelector weekKey={weekKey} canGoForward onChange={(amount) => setAnchorDate((current) => addWeeks(current, amount))} />
      <WeeklyHero completedMinutes={completedMinutes} targetMinutes={WEEKLY_STUDY_TARGET_MINUTES} />
      <GamificationCard stats={gameStats} />
      <View style={styles.categorySection}>
        <SectionTitle title="Carga da semana" detail="8h20 no total" />
        <CategorySummary minutesByCategory={minutesByCategory} />
      </View>
      <DayRail weekKey={weekKey} selectedDay={selectedDay} onSelect={setSelectedDay} />
      <View style={styles.tasksSection}>
        <View style={styles.selectedDayHeader}>
          <View style={styles.selectedDayCopy}>
            <Text style={styles.dateEyebrow}>{DAYS[selectedDay].name.toUpperCase()}</Text>
            <Text style={styles.selectedDate}>{dateTitle}</Text>
          </View>
          {totalSelected > 0 ? <View style={styles.durationPill}><Text style={styles.durationText}>{formatMinutes(totalSelected)}</Text></View> : null}
        </View>
        {dayTasks.length > 0 ? dayTasks.map((task) => {
          const progress = week.tasks[task.id];
          return (
            <TaskCard key={task.id} task={taskForToday(task)} done={Boolean(progress?.done)} notes={progress?.notes ?? ""}
              onToggle={() => setTaskDone(weekKey, task.id, !progress?.done)}
              onNotesChange={(notes) => setTaskNotes(weekKey, task.id, notes)} />
          );
        }) : <EmptyState icon="weather-night" title="Um dia para respirar" message="A sexta-feira fica reservada ao descanso dos estudos. Seus registros esportivos continuam em Treinos." />}
      </View>
      <Surface style={styles.trainingCard}>
        <View style={styles.trainingHeading}>
          <View style={styles.trainingIcon}><MaterialCommunityIcons name="run" size={18} color={COLORS.teal} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.trainingKicker}>MOVIMENTO · REFERÊNCIA DA PLANILHA</Text>
            <Text style={styles.trainingTitle}>{TRAINING_HINTS[selectedDay]}</Text>
          </View>
        </View>
        <InfoBanner icon="information-outline" tone="warning">A agenda esportiva é apenas uma referência. Carga, intensidade e distribuição seguem a periodização atual e as orientações do treinador.</InfoBanner>
      </Surface>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  categorySection: { gap: 13 },
  tasksSection: { gap: 4 },
  selectedDayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8, gap: 10 },
  selectedDayCopy: { flex: 1, gap: 3 },
  dateEyebrow: { color: COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  selectedDate: { color: COLORS.text, fontFamily: "serif", fontSize: 19, fontWeight: "700", textTransform: "capitalize" },
  durationPill: { backgroundColor: "#3B3040", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 11 },
  durationText: { color: "#FFD36E", fontSize: 11, fontWeight: "800" },
  trainingCard: { gap: 12, backgroundColor: "#20253A" },
  trainingHeading: { flexDirection: "row", alignItems: "center", gap: 9 },
  trainingIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: "#243C42", alignItems: "center", justifyContent: "center" },
  trainingKicker: { color: COLORS.muted, fontSize: 8, fontWeight: "800", letterSpacing: 0.8 },
  trainingTitle: { color: COLORS.text, fontSize: 12, fontWeight: "700", marginTop: 4, textTransform: "capitalize" },
});
