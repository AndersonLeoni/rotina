import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { AppPage, COLORS, EmptyState, InfoBanner, PageHeader, SectionTitle, StorageStatus, Surface } from "@/components/ritmo-ui";
import { COURSE_MILESTONES } from "@/lib/study-plan";
import { useTracker, type CourseProgress } from "@/lib/tracker-store";

const STATUSES: CourseProgress["status"][] = ["Não iniciado", "Em andamento", "Concluído"];

export default function CursoScreen() {
  const { storageReady, loadError, saveStatus, getCourse, updateCourse } = useTracker();
  const [expandedId, setExpandedId] = useState<string | null>(COURSE_MILESTONES[0].id);
  const completed = COURSE_MILESTONES.filter((item) => getCourse(item.id).status === "Concluído").length;
  const inProgress = COURSE_MILESTONES.filter((item) => getCourse(item.id).status === "Em andamento").length;

  if (!storageReady) return <AppPage><PageHeader eyebrow="registro de aprendizagem" title="Curso.dev /ia" /><EmptyState icon={loadError ? "database-alert" : "database-sync-outline"} title={loadError ? "Registros indisponíveis" : "Carregando registros"} message={loadError ?? "Aguarde um instante enquanto seu progresso é recuperado."} /></AppPage>;

  return (
    <AppPage>
      <PageHeader eyebrow="registro de aprendizagem" title="Curso.dev /ia" subtitle="Acompanhe os marcos e o tempo real investido, no seu ritmo." />
      <StorageStatus />
      <Surface style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryKicker}>CIRCUITOS</Text>
            <Text style={styles.summaryTitle}>{completed} concluídos <Text style={styles.summaryDivider}>·</Text> {inProgress} em andamento</Text>
          </View>
          <View style={styles.summaryIcon}><MaterialCommunityIcons name="source-branch" size={20} color={COLORS.teal} /></View>
        </View>
        <Text style={styles.summaryCopy}>O curso.dev /ia não publica carga horária total fixa. Registre cada marco e o tempo efetivamente estudado.</Text>
      </Surface>

      <InfoBanner icon="lightbulb-outline">O avanço depende do ritmo real, das aulas disponíveis e das atualizações dos quatro circuitos — não apenas do calendário.</InfoBanner>

      {[1, 2, 3, 4].map((circuit) => {
        const items = COURSE_MILESTONES.filter((item) => item.circuit === circuit);
        return (
          <View key={circuit} style={styles.circuitGroup}>
            <SectionTitle title={`Circuito ${circuit}`} detail={`${items.filter((item) => getCourse(item.id).status === "Concluído").length}/${items.length} marcos`} />
            {items.map((item) => {
              const progress = getCourse(item.id);
              const expanded = expandedId === item.id;
              return (
                <Surface key={item.id} style={styles.milestoneCard}>
                  <Pressable onPress={() => setExpandedId(expanded ? null : item.id)} accessibilityRole="button" accessibilityState={{ expanded }} style={styles.milestoneHeading}>
                    <View style={[styles.statusDot, progress.status === "Concluído" && styles.statusDotDone, progress.status === "Em andamento" && styles.statusDotCurrent]} />
                    <View style={styles.milestoneTitleWrap}>
                      <Text style={styles.milestoneTitle}>{item.title}</Text>
                      <Text style={styles.milestoneStatus}>{progress.status}</Text>
                    </View>
                    <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={COLORS.muted} />
                  </Pressable>
                  {expanded ? (
                    <View style={styles.milestoneFields}>
                      <Text style={styles.fieldLabel}>STATUS</Text>
                      <View style={styles.statusChoices}>
                        {STATUSES.map((status) => (
                          <Pressable key={status} onPress={() => updateCourse(item.id, { status, completedAt: status === "Concluído" ? (progress.completedAt || new Date().toLocaleDateString("pt-BR")) : "" })} style={[styles.statusChoice, progress.status === status && styles.statusChoiceActive]}>
                            <Text style={[styles.statusChoiceText, progress.status === status && styles.statusChoiceTextActive]}>{status}</Text>
                          </Pressable>
                        ))}
                      </View>
                      <View style={styles.fieldPair}>
                        <View style={styles.fieldHalf}>
                          <Text style={styles.fieldLabel}>DATA DE INÍCIO</Text>
                          <TextInput value={progress.startedAt} onChangeText={(startedAt) => updateCourse(item.id, { startedAt })} placeholder="DD/MM/AAAA" placeholderTextColor="#9A9DA0" style={styles.fieldInput} accessibilityLabel={`Data de início de ${item.title}`} />
                        </View>
                        <View style={styles.fieldHalf}>
                          <Text style={styles.fieldLabel}>CONCLUSÃO</Text>
                          <TextInput value={progress.completedAt} onChangeText={(completedAt) => updateCourse(item.id, { completedAt })} placeholder="DD/MM/AAAA" placeholderTextColor="#9A9DA0" style={styles.fieldInput} accessibilityLabel={`Data de conclusão de ${item.title}`} />
                        </View>
                      </View>
                      <View>
                        <Text style={styles.fieldLabel}>TEMPO INVESTIDO</Text>
                        <View style={styles.minutesField}>
                          <MaterialCommunityIcons name="timer-outline" size={17} color={COLORS.teal} />
                          <TextInput value={progress.minutes} onChangeText={(minutes) => updateCourse(item.id, { minutes: minutes.replace(/[^0-9]/g, "") })} keyboardType="number-pad" placeholder="Minutos totais" placeholderTextColor="#9A9DA0" style={styles.minutesInput} accessibilityLabel={`Tempo investido em ${item.title}`} />
                          <Text style={styles.unit}>min</Text>
                        </View>
                      </View>
                      <View>
                        <Text style={styles.fieldLabel}>NOTAS E DÚVIDAS</Text>
                        <TextInput value={progress.notes} onChangeText={(notes) => updateCourse(item.id, { notes })} multiline textAlignVertical="top" placeholder="O que aprendeu, aplicou ou precisa revisar…" placeholderTextColor="#9A9DA0" style={styles.notesInput} accessibilityLabel={`Notas de ${item.title}`} />
                      </View>
                      <View style={styles.savedLabel}><MaterialCommunityIcons name={saveStatus === "error" ? "alert-circle-outline" : saveStatus === "saved" ? "check-circle-outline" : "progress-clock"} size={13} color={saveStatus === "error" ? COLORS.coral : COLORS.green} /><Text style={[styles.savedText, saveStatus === "error" && { color: COLORS.coral }]}>{saveStatus === "error" ? "Falha ao salvar" : saveStatus === "saved" ? "Salvo no dispositivo" : "Salvando…"}</Text></View>
                    </View>
                  ) : null}
                </Surface>
              );
            })}
          </View>
        );
      })}
    </AppPage>
  );
}

const styles = StyleSheet.create({
  summaryCard: { gap: 10 },
  summaryTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryKicker: { color: COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1.3 },
  summaryTitle: { color: COLORS.text, fontSize: 17, fontWeight: "800", marginTop: 4 },
  summaryDivider: { color: COLORS.coral },
  summaryIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: "#243C42", alignItems: "center", justifyContent: "center" },
  summaryCopy: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  circuitGroup: { gap: 10 },
  milestoneCard: { padding: 0, overflow: "hidden" },
  milestoneHeading: { minHeight: 68, paddingHorizontal: 14, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  statusDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#D7D5CF" },
  statusDotDone: { backgroundColor: COLORS.green },
  statusDotCurrent: { backgroundColor: COLORS.coral },
  milestoneTitleWrap: { flex: 1, gap: 4 },
  milestoneTitle: { color: COLORS.text, fontSize: 13, fontWeight: "700", lineHeight: 18 },
  milestoneStatus: { color: COLORS.muted, fontSize: 10 },
  milestoneFields: { borderTopWidth: 1, borderTopColor: "#3A4059", paddingHorizontal: 14, paddingTop: 13, paddingBottom: 14, gap: 12 },
  fieldLabel: { color: COLORS.muted, fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginBottom: 5 },
  statusChoices: { flexDirection: "row", gap: 5 },
  statusChoice: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 34, paddingHorizontal: 6, borderRadius: 10, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line },
  statusChoiceActive: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  statusChoiceText: { color: COLORS.muted, fontSize: 9, fontWeight: "700" },
  statusChoiceTextActive: { color: COLORS.white },
  fieldPair: { flexDirection: "row", gap: 8 },
  fieldHalf: { flex: 1 },
  fieldInput: { minHeight: 40, borderRadius: 10, backgroundColor: "#20253A", borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 10, color: COLORS.text, fontSize: 12 },
  minutesField: { minHeight: 41, borderRadius: 10, backgroundColor: "#20253A", borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  minutesInput: { flex: 1, color: COLORS.text, fontSize: 12, paddingVertical: 8 },
  unit: { color: COLORS.muted, fontSize: 10, fontWeight: "700" },
  notesInput: { minHeight: 76, borderRadius: 10, backgroundColor: "#20253A", borderWidth: 1, borderColor: COLORS.line, padding: 10, color: COLORS.text, fontSize: 12, lineHeight: 18 },
  savedLabel: { flexDirection: "row", alignItems: "center", gap: 4 },
  savedText: { color: COLORS.green, fontSize: 9, fontWeight: "700" },
});
