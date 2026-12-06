import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CATEGORIES, DAYS, type StudyCategory, type StudyTask } from "@/lib/study-plan";
import { dateForDay, formatMinutes, formatWeekRange, getDateKey, useTracker } from "@/lib/tracker-store";

export const COLORS = {
  ink: "#111526",
  text: "#F1F3FF",
  paper: "#171A2B",
  card: "#252A3E",
  white: "#F7F8FF",
  muted: "#A2A9C0",
  line: "#3A4059",
  coral: "#43C7F1",
  cyan: "#43C7F1",
  teal: "#55D8B6",
  mint: "#74E0A0",
  gold: "#FFD36E",
  pale: "#323851",
  green: "#74E0A0",
  lilac: "#A58BFF",
};

export function AppPage({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.pageHeader}>
      <View style={styles.headerCopy}>
        <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function WeekSelector({ weekKey, canGoForward, onChange }: { weekKey: string; canGoForward: boolean; onChange: (amount: number) => void }) {
  return (
    <View style={styles.weekSelector}>
      <Pressable accessibilityRole="button" accessibilityLabel="Semana anterior" onPress={() => onChange(-1)} style={styles.weekArrow}>
        <MaterialCommunityIcons name="chevron-left" size={22} color={COLORS.text} />
      </Pressable>
      <View style={styles.weekCaption}>
        <Text style={styles.weekCaptionLabel}>SEMANA DE ESTUDOS</Text>
        <Text style={styles.weekCaptionValue}>{formatWeekRange(weekKey)}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Próxima semana" disabled={!canGoForward} onPress={() => onChange(1)} style={[styles.weekArrow, !canGoForward && styles.disabledArrow]}>
        <MaterialCommunityIcons name="chevron-right" size={22} color={canGoForward ? COLORS.ink : "#B5B2AB"} />
      </Pressable>
    </View>
  );
}

export function DayRail({ weekKey, selectedDay, onSelect }: { weekKey: string; selectedDay: number; onSelect: (day: number) => void }) {
  const todayKey = getDateKey(new Date());
  return (
    <View style={styles.dayRail}>
      {DAYS.map((day, index) => {
        const date = dateForDay(weekKey, index);
        const isToday = getDateKey(date) === todayKey;
        const active = selectedDay === index;
        return (
          <Pressable key={day.short} onPress={() => onSelect(index)} accessibilityRole="button" accessibilityLabel={`${day.name}, dia ${date.getDate()}`} style={[styles.dayChip, active && styles.dayChipActive]}>
            <Text style={[styles.dayChipLabel, active && styles.dayChipLabelActive]}>{day.short}</Text>
            <Text style={[styles.dayChipDate, active && styles.dayChipDateActive]}>{date.getDate()}</Text>
            <View style={[styles.todayDot, { backgroundColor: isToday ? (active ? COLORS.white : COLORS.coral) : "transparent" }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {detail ? <Text style={styles.sectionDetail}>{detail}</Text> : null}
    </View>
  );
}

export function WeeklyHero({ completedMinutes, targetMinutes }: { completedMinutes: number; targetMinutes: number }) {
  const ratio = targetMinutes === 0 ? 0 : Math.min(completedMinutes / targetMinutes, 1);
  return (
    <View style={styles.hero}>
      <View style={styles.heroTop}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>META DE FORMAÇÃO</Text>
          <Text style={styles.heroNumber}>{formatMinutes(completedMinutes)}<Text style={styles.heroDivider}> / </Text>{formatMinutes(targetMinutes)}</Text>
          <Text style={styles.heroCaption}>registradas nesta semana</Text>
        </View>
        <View style={styles.heroBadge}>
          <MaterialCommunityIcons name="book-open-page-variant" size={18} color={COLORS.text} />
          <Text style={styles.heroBadgeText}>{formatMinutes(targetMinutes)}</Text>
        </View>
      </View>
      <View style={styles.heroTrack}>
        <View style={[styles.heroFill, { width: `${Math.max(ratio * 100, completedMinutes ? 2 : 0)}%` }]} />
      </View>
      <View style={styles.heroFooter}>
        <Text style={styles.heroCaption}>{Math.round(ratio * 100)}% do plano concluído</Text>
        <Text style={styles.heroCaption}>{formatMinutes(Math.max(targetMinutes - completedMinutes, 0))} restantes</Text>
      </View>
    </View>
  );
}

export function CategorySummary({ minutesByCategory }: { minutesByCategory: Record<StudyCategory, number> }) {
  return (
    <View style={styles.categoryList}>
      {(Object.keys(CATEGORIES) as StudyCategory[]).filter((key) => CATEGORIES[key].minutes > 0).map((key) => {
        const category = CATEGORIES[key];
        const done = minutesByCategory[key] ?? 0;
        const ratio = Math.min(done / category.minutes, 1);
        return (
          <View key={key} style={styles.categoryRow}>
            <View style={[styles.categoryMark, { backgroundColor: category.color }]} />
            <View style={styles.categoryMain}>
              <View style={styles.categoryTextRow}>
                <Text style={styles.categoryName}>{category.label}</Text>
                <Text style={styles.categoryTime}>{formatMinutes(done)} <Text style={styles.categorySlash}>/ {formatMinutes(category.minutes)}</Text></Text>
              </View>
              <View style={styles.categoryTrack}>
                <View style={[styles.categoryFill, { width: `${ratio * 100}%`, backgroundColor: category.color }]} />
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function TaskCard({ task, done, notes, onToggle, onNotesChange }: { task: StudyTask; done: boolean; notes: string; onToggle: () => void; onNotesChange: (value: string) => void }) {
  const category = CATEGORIES[task.category];
  return (
    <View style={[styles.taskCard, done && styles.taskCardDone]}>
      <View style={[styles.taskAccent, { backgroundColor: done ? COLORS.green : category.color }]} />
      <View style={styles.taskContent}>
        <View style={styles.taskTop}>
          <Pressable onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`Marcar ${task.title} como ${done ? "não concluída" : "concluída"}`} style={[styles.checkbox, done && styles.checkboxDone]}>
            {done ? <MaterialCommunityIcons name="check" size={15} color={COLORS.white} /> : null}
          </Pressable>
          <View style={styles.taskTitleBlock}>
            <View style={styles.taskMeta}>
              <Text style={[styles.taskCategory, { color: category.color }]}>{category.label.toUpperCase()}</Text>
              <Text style={styles.taskDot}>·</Text>
              <Text style={styles.taskTime}>{formatMinutes(task.minutes)}</Text>
            </View>
            <Text style={[styles.taskTitle, done && styles.taskTitleDone]}>{task.title}</Text>
          </View>
          {done ? <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.green} /> : null}
        </View>
        <Text style={styles.taskFocus}>{task.focus}</Text>
        <View style={styles.noteWrap}>
          <MaterialCommunityIcons name="note-text-outline" size={16} color={COLORS.muted} />
          <TextInput
            value={notes}
            onChangeText={onNotesChange}
            placeholder="Anotação desta tarefa…"
            placeholderTextColor="#9A9DA0"
            multiline
            textAlignVertical="top"
            style={styles.noteInput}
            accessibilityLabel={`Notas: ${task.title}`}
          />
        </View>
      </View>
    </View>
  );
}

export function ActivityRow({ label, icon, checked, onToggle, hint }: { label: string; icon: string; checked: boolean; onToggle: () => void; hint?: string }) {
  return (
    <Pressable onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked }} style={[styles.activityRow, checked && styles.activityRowDone]}>
      <View style={[styles.activityIcon, checked && styles.activityIconDone]}>
        <MaterialCommunityIcons name={icon as never} size={20} color={checked ? COLORS.white : COLORS.teal} />
      </View>
      <View style={styles.activityCopy}>
        <Text style={[styles.activityLabel, checked && styles.activityLabelDone]}>{label}</Text>
        {hint ? <Text style={styles.activityHint}>{hint}</Text> : null}
      </View>
      <View style={[styles.activityCheck, checked && styles.activityCheckDone]}>
        {checked ? <MaterialCommunityIcons name="check" size={16} color={COLORS.white} /> : null}
      </View>
    </Pressable>
  );
}

export function NoteField({ label, value, onChangeText, placeholder, minHeight = 108 }: TextInputProps & { label: string; minHeight?: number }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.noteField, focused && styles.noteFieldFocused]}>
      <View style={styles.noteFieldHead}>
        <MaterialCommunityIcons name="text-box-edit-outline" size={18} color={COLORS.teal} />
        <Text style={styles.noteFieldLabel}>{label}</Text>
      </View>
      <TextInput
        {...{ value, onChangeText, placeholder }}
        multiline
        textAlignVertical="top"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor="#9A9DA0"
        style={[styles.noteFieldInput, { minHeight }]}
      />
    </View>
  );
}

export function InfoBanner({ icon, children, tone = "soft" }: { icon: string; children: React.ReactNode; tone?: "soft" | "warning" }) {
  return (
    <View style={[styles.infoBanner, tone === "warning" && styles.infoBannerWarning]}>
      <MaterialCommunityIcons name={icon as never} size={19} color={tone === "warning" ? COLORS.coral : COLORS.teal} />
      <Text style={styles.infoBannerText}>{children}</Text>
    </View>
  );
}

export function StorageStatus() {
  const { loadError, saveStatus } = useTracker();
  if (loadError) return <InfoBanner icon="database-alert" tone="warning">{loadError}</InfoBanner>;
  if (saveStatus === "error") return <InfoBanner icon="alert-circle-outline" tone="warning">Não foi possível gravar os últimos registros neste aparelho. Eles ainda estão apenas nesta sessão e podem se perder ao fechar o app.</InfoBanner>;
  return null;
}

export function Surface({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function EmptyState({ icon, title, message }: { icon: string; title: string; message: string }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}><MaterialCommunityIcons name={icon as never} size={24} color={COLORS.teal} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36, gap: 18 },
  pageHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 14, paddingBottom: 2 },
  headerCopy: { flex: 1 },
  eyebrow: { color: COLORS.teal, fontSize: 10, fontWeight: "800", letterSpacing: 1.8, marginBottom: 7 },
  pageTitle: { color: COLORS.text, fontFamily: "serif", fontSize: 31, fontWeight: "700", lineHeight: 36 },
  pageSubtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 6, maxWidth: 340 },
  weekSelector: { minHeight: 58, backgroundColor: COLORS.card, borderColor: COLORS.line, borderWidth: 1, borderRadius: 18, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  weekArrow: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.paper },
  disabledArrow: { backgroundColor: "#3A4059" },
  weekCaption: { alignItems: "center", gap: 2 },
  weekCaptionLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.1 },
  weekCaptionValue: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  dayRail: { flexDirection: "row", gap: 7 },
  dayChip: { flex: 1, minWidth: 39, height: 67, borderRadius: 15, backgroundColor: COLORS.card, borderColor: COLORS.line, borderWidth: 1, alignItems: "center", justifyContent: "center", gap: 1 },
  dayChipActive: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  dayChipLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "800" },
  dayChipLabelActive: { color: "#D5D9DD" },
  dayChipDate: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  dayChipDateActive: { color: COLORS.white },
  todayDot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
  hero: { borderRadius: 22, backgroundColor: COLORS.ink, padding: 20, gap: 17 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroCopy: { gap: 2 },
  heroEyebrow: { color: "#AFC0C3", fontSize: 10, fontWeight: "800", letterSpacing: 1.3 },
  heroNumber: { color: COLORS.white, fontSize: 29, fontWeight: "800", letterSpacing: -0.7, marginTop: 6 },
  heroDivider: { color: "#839198", fontSize: 21, fontWeight: "400" },
  heroCaption: { color: "#AEB8BF", fontSize: 11, lineHeight: 17 },
  heroBadge: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, backgroundColor: "#F1E8D8", flexDirection: "row", alignItems: "center", gap: 6 },
  heroBadgeText: { color: COLORS.ink, fontSize: 12, fontWeight: "800" },
  heroTrack: { height: 7, borderRadius: 6, backgroundColor: "#354354", overflow: "hidden" },
  heroFill: { height: "100%", borderRadius: 6, backgroundColor: COLORS.coral },
  heroFooter: { flexDirection: "row", justifyContent: "space-between" },
  sectionTitleRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginBottom: -7 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionDetail: { color: COLORS.muted, fontSize: 11 },
  categoryList: { backgroundColor: COLORS.card, borderColor: COLORS.line, borderWidth: 1, borderRadius: 19, paddingHorizontal: 15, paddingVertical: 4 },
  categoryRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderBottomColor: "#3A4059", borderBottomWidth: 1 },
  categoryMark: { height: 28, width: 4, borderRadius: 3 },
  categoryMain: { flex: 1, gap: 6 },
  categoryTextRow: { flexDirection: "row", justifyContent: "space-between", gap: 7 },
  categoryName: { color: COLORS.text, fontSize: 12, fontWeight: "700", flexShrink: 1 },
  categoryTime: { color: COLORS.text, fontSize: 11, fontWeight: "700" },
  categorySlash: { color: COLORS.muted, fontWeight: "500" },
  categoryTrack: { height: 4, borderRadius: 3, backgroundColor: COLORS.pale, overflow: "hidden" },
  categoryFill: { height: "100%", borderRadius: 3 },
  taskCard: { flexDirection: "row", overflow: "hidden", borderRadius: 18, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.line, marginBottom: 10 },
  taskCardDone: { borderColor: "#CAD8CC" },
  taskAccent: { width: 4 },
  taskContent: { flex: 1, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 11, gap: 8 },
  taskTop: { flexDirection: "row", alignItems: "flex-start", gap: 11 },
  checkbox: { marginTop: 3, width: 23, height: 23, borderRadius: 8, borderColor: "#C8C9C5", borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  checkboxDone: { borderColor: COLORS.green, backgroundColor: COLORS.green },
  taskTitleBlock: { flex: 1, gap: 3 },
  taskMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  taskCategory: { fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  taskDot: { color: "#A7A7A2", fontSize: 12 },
  taskTime: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  taskTitle: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  taskTitleDone: { color: COLORS.green },
  taskFocus: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginLeft: 34 },
  noteWrap: { flexDirection: "row", gap: 8, alignItems: "flex-start", borderTopColor: "#3A4059", borderTopWidth: 1, paddingTop: 7, marginLeft: 34 },
  noteInput: { flex: 1, minHeight: 28, maxHeight: 96, color: COLORS.text, fontSize: 12, lineHeight: 17, padding: 0 },
  activityRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.line, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 11 },
  activityRowDone: { borderColor: "#CAD8CC", backgroundColor: "#252F39" },
  activityIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#243C42" },
  activityIconDone: { backgroundColor: COLORS.teal },
  activityCopy: { flex: 1, gap: 3 },
  activityLabel: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  activityLabelDone: { color: COLORS.green },
  activityHint: { color: COLORS.muted, fontSize: 10, lineHeight: 15 },
  activityCheck: { width: 23, height: 23, borderRadius: 8, borderWidth: 1.4, borderColor: "#C8C9C5", alignItems: "center", justifyContent: "center" },
  activityCheckDone: { borderColor: COLORS.green, backgroundColor: COLORS.green },
  noteField: { backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, borderColor: COLORS.line, padding: 14 },
  noteFieldFocused: { borderColor: COLORS.teal },
  noteFieldHead: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 10 },
  noteFieldLabel: { color: COLORS.text, fontSize: 12, fontWeight: "800", flex: 1 },
  noteSaved: { color: COLORS.green, fontSize: 9, fontWeight: "700" },
  noteFieldInput: { color: COLORS.text, fontSize: 13, lineHeight: 19, padding: 0 },
  infoBanner: { backgroundColor: "#243C42", borderRadius: 15, padding: 12, flexDirection: "row", alignItems: "flex-start", gap: 9 },
  infoBannerWarning: { backgroundColor: "#422D36" },
  infoBannerText: { color: COLORS.text, flex: 1, fontSize: 11, lineHeight: 17 },
  surface: { backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, borderColor: COLORS.line, padding: 15 },
  emptyState: { alignItems: "center", backgroundColor: COLORS.card, borderRadius: 18, paddingVertical: 22, paddingHorizontal: 18, borderWidth: 1, borderColor: COLORS.line, gap: 8 },
  emptyIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: "#243C42", alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800" },
  emptyMessage: { color: COLORS.muted, fontSize: 12, lineHeight: 18, textAlign: "center" },
});
