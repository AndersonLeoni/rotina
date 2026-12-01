import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ACTIVITIES, TRAINING_HINTS, type ActivityKey } from "@/lib/study-plan";
import {
  ActivityRow, AppPage, COLORS, DayRail, EmptyState, InfoBanner, NoteField, PageHeader,
  SectionTitle, StorageStatus, WeekSelector,
} from "@/components/ritmo-ui";
import { addWeeks, dateForDay, getDateKey, getWeekKey, useTracker } from "@/lib/tracker-store";

const ACTIVITY_ORDER: ActivityKey[] = ["swim", "training", "strength", "recovery"];

export default function CheckInScreen() {
  const { storageReady, loadError, getWeek, setActivity, setCheckInNotes, setWeeklyReview } = useTracker();
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => (new Date().getDay() + 6) % 7);
  const weekKey = getWeekKey(anchorDate);
  const week = getWeek(weekKey);
  const selectedDate = dateForDay(weekKey, selectedDay);
  const dateKey = getDateKey(selectedDate);
  const checkIn = week.checkIns[dateKey] ?? { activities: {}, notes: "" };
  const checkedCount = ACTIVITY_ORDER.filter((key) => checkIn.activities[key]).length;
  const fullDate = selectedDate.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  if (!storageReady) return <AppPage><PageHeader eyebrow="consistência também é recuperação" title="Check-in" /><EmptyState icon={loadError ? "database-alert" : "database-sync-outline"} title={loadError ? "Registros indisponíveis" : "Carregando registros"} message={loadError ?? "Aguarde um instante enquanto seus dados locais são recuperados."} /></AppPage>;

  return (
    <AppPage>
      <PageHeader eyebrow="consistência também é recuperação" title="Check-in" subtitle="Registre o treino real, sua energia e os ajustes que fizeram diferença." />
      <StorageStatus />
      <WeekSelector weekKey={weekKey} canGoForward onChange={(amount) => setAnchorDate((current) => addWeeks(current, amount))} />
      <DayRail weekKey={weekKey} selectedDay={selectedDay} onSelect={setSelectedDay} />
      <View style={styles.dayHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>CHECK-IN DIÁRIO</Text>
          <Text style={styles.dateTitle}>{fullDate}</Text>
        </View>
        <View style={styles.countPill}><Text style={styles.countText}>{checkedCount}/4</Text></View>
      </View>

      <View style={styles.activityList}>
        {ACTIVITY_ORDER.map((activity) => (
          <ActivityRow
            key={activity}
            label={ACTIVITIES[activity].label}
            icon={ACTIVITIES[activity].icon}
            checked={Boolean(checkIn.activities[activity])}
            onToggle={() => setActivity(weekKey, dateKey, activity, !checkIn.activities[activity])}
            hint={activity === "training" && TRAINING_HINTS[selectedDay] ? TRAINING_HINTS[selectedDay] : undefined}
          />
        ))}
      </View>

      <NoteField
        label="Observações do dia"
        value={checkIn.notes}
        onChangeText={(notes) => setCheckInNotes(weekKey, dateKey, notes)}
        placeholder="Energia, recuperação, como foi o treino ou o que ajustar…"
      />

      <InfoBanner icon="heart-pulse" tone="warning">A programação esportiva da planilha serve somente como referência de agenda. Siga a periodização atual e as orientações do treinador para carga, intensidade e distribuição.</InfoBanner>

      <View style={styles.reviewSection}>
        <SectionTitle title="Revisão da semana" detail="domingo" />
        <Text style={styles.reviewQuestion}>O que funcionou? O que ajustar? Houve sinais de fadiga ou excesso de carga?</Text>
        <NoteField
          label="Notas da revisão semanal"
          value={week.weeklyReview}
          onChangeText={(notes) => setWeeklyReview(weekKey, notes)}
          placeholder="Uma observação para levar para a próxima semana…"
          minHeight={126}
        />
      </View>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  dayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: -3 },
  kicker: { color: COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  dateTitle: { color: COLORS.text, fontFamily: "serif", fontSize: 18, fontWeight: "700", marginTop: 3, textTransform: "capitalize" },
  countPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 11, backgroundColor: "#243C42" },
  countText: { color: COLORS.teal, fontSize: 11, fontWeight: "800" },
  activityList: { gap: 8 },
  reviewSection: { gap: 12, paddingTop: 3 },
  reviewQuestion: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  loading: { color: COLORS.muted, fontSize: 11, textAlign: "center" },
});
