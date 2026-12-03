import { useMemo, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, InfoBanner, SectionTitle, Surface } from "@/components/ritmo-ui";
import { COURSE_TRAILS, countTrackCheckIns, TRAIL_ORDER } from "@/lib/course-tracks";
import { useTracker } from "@/lib/tracker-store";
import type { StudyTrackKey } from "@/lib/study-plan";

const MAP_STEP_HEIGHT = 82;
const VIEWBOX_WIDTH = 340;

export function CourseRoadmap() {
  const { weeks } = useTracker();
  const [selectedKey, setSelectedKey] = useState<StudyTrackKey>("espanhol");
  const trail = COURSE_TRAILS[selectedKey];
  const sessions = countTrackCheckIns(weeks, selectedKey);
  const completed = Math.min(trail.initialCompleted + sessions, trail.stages.length);
  const progress = trail.stages.length ? Math.round((completed / trail.stages.length) * 100) : 0;
  const mapHeight = trail.stages.length * MAP_STEP_HEIGHT + 20;
  const points = useMemo(() => trail.stages.map((_, index) => ({
    x: index % 2 === 0 ? 126 : 214,
    y: 40 + index * MAP_STEP_HEIGHT,
  })), [trail.stages]);
  const fullPath = points.map((point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const midY = (previous.y + point.y) / 2;
    return `Q ${previous.x} ${midY} ${point.x} ${point.y}`;
  }).join(" ");
  const completedPoints = points.slice(0, completed);
  const donePath = completedPoints.length > 1 ? completedPoints.map((point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = completedPoints[index - 1];
    return `Q ${previous.x} ${(previous.y + point.y) / 2} ${point.x} ${point.y}`;
  }).join(" ") : "";
  const activeStage = trail.stages[completed];

  return (
    <View style={styles.root}>
      <SectionTitle title="Escolha uma trilha" detail="o check-in acende o caminho" />
      <View style={styles.trackPicker}>
        {TRAIL_ORDER.map((key) => {
          const option = COURSE_TRAILS[key];
          const active = selectedKey === key;
          return (
            <Pressable key={key} onPress={() => setSelectedKey(key)} accessibilityRole="tab" accessibilityState={{ selected: active }} style={[styles.trackChip, active && { borderColor: option.color, backgroundColor: `${option.color}20` }]}>
              <MaterialCommunityIcons name={option.icon as never} size={15} color={option.color} />
              <Text numberOfLines={1} style={[styles.trackChipText, active && { color: COLORS.text }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Surface style={styles.progressCard}>
        <View style={styles.progressTop}>
          <View style={styles.progressCopy}>
            <Text style={styles.progressKicker}>MAPA DE FORMAÇÃO</Text>
            <Text style={styles.progressTitle}>{trail.label}</Text>
            <Text style={styles.progressHint}>
              {selectedKey === "cursodev" ? `${completed}/${trail.stages.length} etapas · ${sessions} check-ins nesta trilha` : `${completed}/${trail.stages.length} etapas liberadas pelos check-ins`}
            </Text>
          </View>
          <View style={[styles.percentBadge, { borderColor: trail.color }]}>
            <Text style={[styles.percentText, { color: trail.color }]}>{progress}%</Text>
          </View>
        </View>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: trail.color }]} /></View>
        {activeStage ? (
          <View style={styles.nextStep}>
            <MaterialCommunityIcons name="flag-checkered" size={16} color={trail.color} />
            <Text style={styles.nextStepText}>Próxima parada: <Text style={styles.nextStepStrong}>{activeStage.title}</Text></Text>
          </View>
        ) : (
          <View style={styles.nextStep}>
            <MaterialCommunityIcons name="check-decagram" size={16} color={COLORS.mint} />
            <Text style={styles.nextStepText}>Trilha inicial concluída. Os próximos check-ins contam como prática contínua.</Text>
          </View>
        )}
      </Surface>

      <View style={[styles.map, { height: mapHeight }]}>
        <Svg width="100%" height={mapHeight} viewBox={`0 0 ${VIEWBOX_WIDTH} ${mapHeight}`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
          <Path d={fullPath} fill="none" stroke="#3C4560" strokeWidth={8} strokeDasharray="2 12" strokeLinecap="round" />
          {donePath ? <Path d={donePath} fill="none" stroke={trail.color} strokeWidth={5} strokeLinecap="round" opacity={0.72} /> : null}
        </Svg>
        {trail.stages.map((stage, index) => {
          const isDone = index < completed;
          const isCurrent = index === completed;
          const alignLeft = index % 2 === 0;
          const stateColor = isDone ? COLORS.mint : isCurrent ? trail.color : COLORS.muted;
          return (
            <View key={stage.id} accessible accessibilityLabel={`${stage.title}: ${isDone ? "concluída" : isCurrent ? "próxima etapa" : "bloqueada"}`} style={[styles.nodePosition, { top: 5 + index * MAP_STEP_HEIGHT, alignSelf: alignLeft ? "flex-start" : "flex-end" }]}>
              <View style={[styles.nodeCard, isCurrent && { borderColor: trail.color, backgroundColor: "#20283C" }, isDone && styles.nodeCardDone]}>
                <View style={[styles.nodeMark, { borderColor: stateColor, backgroundColor: isDone ? stateColor : "#191D2F" }]}>
                  <MaterialCommunityIcons name={isDone ? "check" : isCurrent ? "flag-variant" : "lock-outline"} size={16} color={isDone ? COLORS.ink : stateColor} />
                </View>
                <View style={styles.nodeCopy}>
                  {stage.group ? <Text style={styles.nodeGroup}>{stage.group.toUpperCase()}</Text> : null}
                  <Text style={[styles.nodeTitle, isDone && styles.nodeTitleDone]}>{stage.title}</Text>
                  <Text style={[styles.nodeState, { color: stateColor }]}>{isDone ? "CHECK-IN CONCLUÍDO" : isCurrent ? "PRÓXIMA ETAPA" : "ETAPA BLOQUEADA"}</Text>
                </View>
                {stage.xp ? <View style={styles.xpPill}><Text style={styles.xpText}>{stage.xp} XP</Text></View> : null}
              </View>
            </View>
          );
        })}
      </View>

      {selectedKey === "cursodev" ? (
        <InfoBanner icon="construction" tone="warning">A trilha oficial do curso.dev está em construção. Os dois primeiros checkpoints aparecem concluídos conforme a referência enviada; os demais avanços vêm dos check-ins. Novos módulos poderão ser adicionados quando você os compartilhar.</InfoBanner>
      ) : (
        <InfoBanner icon="check-circle-outline">Marque a tarefa do curso como concluída na guia Check-in para avançar um checkpoint. Desmarcar o check-in recalcula o mapa; tarefas futuras continuam contribuindo para sua meta e XP.</InfoBanner>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 13 },
  trackPicker: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  trackChip: { flexGrow: 1, minWidth: "30%", minHeight: 40, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 13, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  trackChipText: { color: COLORS.muted, fontSize: 9, fontWeight: "800", flexShrink: 1 },
  progressCard: { gap: 11, backgroundColor: COLORS.ink },
  progressTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  progressCopy: { flex: 1, gap: 3 },
  progressKicker: { color: COLORS.muted, fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  progressTitle: { color: COLORS.text, fontSize: 18, fontWeight: "900" },
  progressHint: { color: COLORS.muted, fontSize: 9, lineHeight: 14 },
  percentBadge: { minWidth: 48, minHeight: 42, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#20253A" },
  percentText: { fontSize: 12, fontWeight: "900" },
  progressTrack: { height: 6, borderRadius: 5, backgroundColor: "#353B55", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5 },
  nextStep: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  nextStepText: { flex: 1, color: COLORS.muted, fontSize: 10, lineHeight: 15 },
  nextStepStrong: { color: COLORS.text, fontWeight: "800" },
  map: { position: "relative", overflow: "hidden", marginHorizontal: -3 },
  nodePosition: { position: "absolute", width: "74%" },
  nodeCard: { minHeight: 70, borderRadius: 17, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 10, paddingVertical: 9, flexDirection: "row", alignItems: "center", gap: 8 },
  nodeCardDone: { borderColor: "#4F826E", backgroundColor: "#202F36" },
  nodeMark: { width: 30, height: 30, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  nodeCopy: { flex: 1, gap: 3 },
  nodeGroup: { color: COLORS.muted, fontSize: 7, fontWeight: "900", letterSpacing: 0.7 },
  nodeTitle: { color: COLORS.text, fontSize: 10, fontWeight: "800", lineHeight: 14 },
  nodeTitleDone: { color: COLORS.mint },
  nodeState: { fontSize: 7, fontWeight: "900", letterSpacing: 0.7 },
  xpPill: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 9, backgroundColor: "#192F38", borderWidth: 1, borderColor: "#386776" },
  xpText: { color: COLORS.cyan, fontSize: 7, fontWeight: "900" },
});
