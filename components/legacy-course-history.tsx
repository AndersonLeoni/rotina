import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { COLORS, Surface } from "@/components/ritmo-ui";
import { useTracker, type CourseProgress } from "@/lib/tracker-store";

const LEGACY_MILESTONES = [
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

const STATUSES: CourseProgress["status"][] = ["Não iniciado", "Em andamento", "Concluído"];
const hasProgress = (progress: CourseProgress) => progress.status !== "Não iniciado"
  || Boolean(progress.startedAt || progress.completedAt || progress.minutes || progress.notes);

export function LegacyCourseHistory() {
  const { getCourse, updateCourse } = useTracker();
  const [expanded, setExpanded] = useState(false);
  const saved = LEGACY_MILESTONES.map((milestone) => ({ ...milestone, progress: getCourse(milestone.id) }))
    .filter((milestone) => hasProgress(milestone.progress));

  if (saved.length === 0) return null;

  return (
    <Surface style={s.card}>
      <Pressable onPress={() => setExpanded((current) => !current)} accessibilityRole="button" accessibilityState={{ expanded }} style={s.heading}>
        <View style={s.icon}><MaterialCommunityIcons name="archive-outline" size={18} color={COLORS.gold} /></View>
        <View style={s.headingCopy}>
          <Text style={s.headingTitle}>Histórico anterior do curso.dev</Text>
          <Text style={s.caption}>{saved.length} {saved.length === 1 ? "registro salvo" : "registros salvos"} · toque para consultar ou editar</Text>
        </View>
        <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={COLORS.muted} />
      </Pressable>
      {expanded ? (
        <View style={s.records}>
          <Text style={s.archiveNote}>São marcos cadastrados na tela antiga; eles não fazem parte da trilha atual nem alteram o novo mapa de check-ins.</Text>
          {saved.map((milestone) => {
            const progress = milestone.progress;
            return (
              <View key={milestone.id} style={s.record}>
                <Text style={s.recordTitle}>{milestone.title}</Text>
                <Text style={s.recordMeta}>Circuito {milestone.circuit} · registro legado</Text>
                <Text style={s.label}>STATUS</Text>
                <View style={s.statusRow}>
                  {STATUSES.map((status) => (
                    <Pressable key={status} onPress={() => updateCourse(milestone.id, { status, completedAt: status === "Concluído" ? (progress.completedAt || new Date().toLocaleDateString("pt-BR")) : "" })} style={[s.statusChoice, progress.status === status && s.statusChoiceActive]}>
                      <Text style={[s.statusText, progress.status === status && s.statusTextActive]}>{status}</Text>
                    </Pressable>
                  ))}
                </View>
                <View style={s.dateRow}>
                  <View style={s.flex}>
                    <Text style={s.label}>INÍCIO</Text>
                    <TextInput value={progress.startedAt} onChangeText={(startedAt) => updateCourse(milestone.id, { startedAt })} placeholder="DD/MM/AAAA" placeholderTextColor={COLORS.muted} style={s.input} accessibilityLabel={`Data de início de ${milestone.title}`} />
                  </View>
                  <View style={s.flex}>
                    <Text style={s.label}>CONCLUSÃO</Text>
                    <TextInput value={progress.completedAt} onChangeText={(completedAt) => updateCourse(milestone.id, { completedAt })} placeholder="DD/MM/AAAA" placeholderTextColor={COLORS.muted} style={s.input} accessibilityLabel={`Data de conclusão de ${milestone.title}`} />
                  </View>
                </View>
                <Text style={s.label}>TEMPO INVESTIDO · MINUTOS</Text>
                <TextInput value={progress.minutes} onChangeText={(minutes) => updateCourse(milestone.id, { minutes: minutes.replace(/[^0-9]/g, "") })} keyboardType="number-pad" placeholder="Minutos totais" placeholderTextColor={COLORS.muted} style={s.input} accessibilityLabel={`Tempo investido em ${milestone.title}`} />
                <Text style={s.label}>NOTAS E DÚVIDAS</Text>
                <TextInput value={progress.notes} onChangeText={(notes) => updateCourse(milestone.id, { notes })} multiline textAlignVertical="top" placeholder="Anotações salvas anteriormente…" placeholderTextColor={COLORS.muted} style={[s.input, s.notes]} accessibilityLabel={`Notas de ${milestone.title}`} />
              </View>
            );
          })}
        </View>
      ) : null}
    </Surface>
  );
}

const s = StyleSheet.create({
  card: { gap: 12, backgroundColor: COLORS.ink },
  heading: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 9 },
  icon: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#FFD36E18", alignItems: "center", justifyContent: "center" },
  headingCopy: { flex: 1, gap: 3 },
  headingTitle: { color: COLORS.text, fontSize: 12, fontWeight: "900" },
  caption: { color: COLORS.muted, fontSize: 9, lineHeight: 13 },
  records: { gap: 10, borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 11 },
  archiveNote: { color: COLORS.muted, fontSize: 9, lineHeight: 14 },
  record: { gap: 7, borderRadius: 15, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card, padding: 11 },
  recordTitle: { color: COLORS.text, fontSize: 11, fontWeight: "800", lineHeight: 15 },
  recordMeta: { color: COLORS.muted, fontSize: 8 },
  label: { color: COLORS.muted, fontSize: 7, fontWeight: "900", letterSpacing: 0.8 },
  statusRow: { flexDirection: "row", gap: 5 },
  statusChoice: { flex: 1, minHeight: 33, alignItems: "center", justifyContent: "center", borderRadius: 9, paddingHorizontal: 4, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line },
  statusChoiceActive: { backgroundColor: COLORS.ink, borderColor: COLORS.cyan },
  statusText: { color: COLORS.muted, fontSize: 8, fontWeight: "700", textAlign: "center" },
  statusTextActive: { color: COLORS.white },
  dateRow: { flexDirection: "row", gap: 7 },
  flex: { flex: 1, gap: 5 },
  input: { minHeight: 38, borderRadius: 9, borderWidth: 1, borderColor: COLORS.line, backgroundColor: "#20253A", paddingHorizontal: 9, paddingVertical: 7, color: COLORS.text, fontSize: 10 },
  notes: { minHeight: 64, textAlignVertical: "top" },
});
