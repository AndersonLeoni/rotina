import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { COLORS, InfoBanner, SectionTitle, Surface } from "@/components/ritmo-ui";
import { RitmoAvatar } from "@/components/ritmo-avatar";
import { COURSE_TRAILS, countTrackCheckIns, TRAIL_ORDER } from "@/lib/course-tracks";
import { useTracker } from "@/lib/tracker-store";
import type { StudyTrackKey } from "@/lib/study-plan";

const MAP_STEP_HEIGHT = 112;
const MAP_TOP = 58;
const VIEWBOX_WIDTH = 360;
const MAP_COLORS = {
  grass: "#173B39",
  grassLight: "#28554A",
  grassDark: "#102D32",
  water: "#24576A",
  sand: "#BD9A68",
  roadEdge: "#433C4A",
  road: "#D8C49B",
  roadCenter: "#8F6F68",
};

function routePath(points: { x: number; y: number }[]) {
  return points.map((point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    return `C ${previous.x} ${previous.y + 48}, ${point.x} ${point.y - 48}, ${point.x} ${point.y}`;
  }).join(" ");
}

export function CourseRoadmap() {
  const { weeks, gameStats } = useTracker();
  const [selectedKey, setSelectedKey] = useState<StudyTrackKey>("espanhol");
  const trail = COURSE_TRAILS[selectedKey];
  const sessions = countTrackCheckIns(weeks, selectedKey);
  const completed = Math.min(trail.initialCompleted + sessions, trail.stages.length);
  const progress = trail.stages.length ? Math.round((completed / trail.stages.length) * 100) : 0;
  const mapHeight = MAP_TOP * 2 + (trail.stages.length - 1) * MAP_STEP_HEIGHT + 74;
  const points = useMemo(() => trail.stages.map((_, index) => ({
    x: index % 2 === 0 ? 44 : VIEWBOX_WIDTH - 44,
    y: MAP_TOP + 34 + index * MAP_STEP_HEIGHT,
  })), [trail.stages]);
  const fullPath = routePath(points);
  const completedPath = routePath(points.slice(0, Math.max(completed, 1)));
  const activeStage = trail.stages[completed];
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(0);
    if (!activeStage) return undefined;
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 720, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== "web" }),
      Animated.timing(pulse, { toValue: 0, duration: 720, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== "web" }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [pulse, activeStage]);

  const markerScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.11] });
  const markerLift = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });

  return (
    <View style={styles.root}>
      <SectionTitle title="Escolha uma trilha" detail="o check-in muda o seu mapa" />
      <View style={styles.trackPicker}>
        {TRAIL_ORDER.map((key) => {
          const option = COURSE_TRAILS[key];
          const selected = selectedKey === key;
          return (
            <Pressable
              key={key}
              onPress={() => setSelectedKey(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[styles.trackChip, selected && { borderColor: option.color, backgroundColor: `${option.color}20` }]}
            >
              <MaterialCommunityIcons name={option.icon as never} size={15} color={option.color} />
              <Text numberOfLines={1} style={[styles.trackChipText, selected && { color: COLORS.text }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Surface style={styles.progressCard}>
        <View style={styles.progressTop}>
          <View style={styles.progressCopy}>
            <Text style={styles.progressKicker}>MAPA DE AVENTURA</Text>
            <Text style={styles.progressTitle}>{trail.label}</Text>
            <Text style={styles.progressHint}>
              {selectedKey === "cursodev" ? `${completed}/${trail.stages.length} etapas · ${sessions} check-ins nesta trilha` : `${completed}/${trail.stages.length} etapas concluídas`}
            </Text>
          </View>
          <View style={[styles.percentBadge, { borderColor: trail.color }]}>
            <Text style={[styles.percentText, { color: trail.color }]}>{progress}%</Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: trail.color }]} />
        </View>
        <View style={styles.nextStep}>
          <MaterialCommunityIcons name={activeStage ? "flag-checkered" : "check-decagram"} size={16} color={activeStage ? trail.color : COLORS.mint} />
          <Text style={styles.nextStepText}>
            {activeStage ? <>Próxima fase: <Text style={styles.nextStepStrong}>{activeStage.title}</Text></> : "Trilha inicial concluída. Os próximos check-ins contam como prática contínua."}
          </Text>
        </View>
      </Surface>

      <View style={[styles.worldMap, { height: mapHeight }]}>
        <Svg width="100%" height={mapHeight} viewBox={`0 0 ${VIEWBOX_WIDTH} ${mapHeight}`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
          <Path d={`M0 0 H${VIEWBOX_WIDTH} V${mapHeight} H0 Z`} fill={MAP_COLORS.grass} />
          {trail.stages.map((_, index) => {
            const y = MAP_TOP + index * MAP_STEP_HEIGHT;
            const zoneColor = Math.floor(index / 2) % 2 === 0 ? MAP_COLORS.grassLight : MAP_COLORS.grassDark;
            return (
              <G key={`terrain-${index}`}>
                <Ellipse cx={index % 2 ? 34 : 326} cy={y + 18} rx="76" ry="43" fill={zoneColor} opacity="0.75" />
                <Ellipse cx={index % 2 ? 326 : 34} cy={y + 61} rx="51" ry="28" fill={MAP_COLORS.water} opacity="0.6" />
                <Path d={`M${index % 2 ? 0 : 184} ${y + 76} Q${index % 2 ? 100 : 260} ${y + 30} ${index % 2 ? 180 : 360} ${y + 81} V${y + 112} H${index % 2 ? 0 : 184} Z`} fill={zoneColor} opacity="0.48" />
                <Circle cx={index % 2 ? 90 : 270} cy={y + 20} r="3" fill={MAP_COLORS.sand} opacity="0.75" />
                <Circle cx={index % 2 ? 107 : 253} cy={y + 27} r="2" fill="#D8E2A0" opacity="0.72" />
              </G>
            );
          })}
          <Path d={fullPath} fill="none" stroke={MAP_COLORS.roadEdge} strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={fullPath} fill="none" stroke={MAP_COLORS.road} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={fullPath} fill="none" stroke={MAP_COLORS.roadCenter} strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
          {completed > 1 ? <Path d={completedPath} fill="none" stroke={trail.color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" /> : null}
          {completed === 1 ? <Circle cx={points[0].x} cy={points[0].y} r="17" fill="none" stroke={trail.color} strokeWidth="4" opacity="0.8" /> : null}
          <Path d={`M18 ${mapHeight - 24} Q180 ${mapHeight - 8} 342 ${mapHeight - 29}`} fill="none" stroke={MAP_COLORS.sand} strokeWidth="2" strokeDasharray="2 9" opacity="0.75" />
        </Svg>

        {trail.stages.map((stage, index) => {
          const isDone = index < completed;
          const isCurrent = index === completed;
          const stageLabel = isDone ? "concluída" : isCurrent ? "próxima etapa" : "bloqueada";
          return (
            <View
              key={stage.id}
              accessible
              accessibilityLabel={`${stage.title}: ${stageLabel}`}
              style={[styles.stageRow, { top: MAP_TOP + index * MAP_STEP_HEIGHT, flexDirection: index % 2 === 0 ? "row" : "row-reverse" }]}
            >
              <View style={styles.markerSlot}>
                {isCurrent ? (
                  <Animated.View style={[styles.currentMarker, { transform: [{ translateY: markerLift }, { scale: markerScale }] }]}>
                    <RitmoAvatar level={gameStats.level} size={41} />
                  </Animated.View>
                ) : (
                  <View style={[styles.levelMarker, isDone ? { backgroundColor: trail.color, borderColor: "#E4FFD7" } : styles.lockedMarker]}>
                    <MaterialCommunityIcons name={isDone ? "check-bold" : "lock-outline"} size={18} color={isDone ? COLORS.ink : "#A1A9BD"} />
                  </View>
                )}
              </View>
              <View style={[styles.stageCard, isCurrent && { borderColor: trail.color, backgroundColor: "#222C3B" }, isDone && styles.stageCardDone]}>
                <View style={styles.stageTop}>
                  <Text style={[styles.stageGroup, isCurrent && { color: trail.color }]}>{stage.group?.toUpperCase() ?? `ETAPA ${String(index + 1).padStart(2, "0")}`}</Text>
                  {stage.xp ? <View style={styles.xpPill}><Text style={styles.xpText}>{stage.xp} XP</Text></View> : null}
                </View>
                <Text style={[styles.stageTitle, isDone && styles.stageTitleDone]}>{stage.title}</Text>
                <Text style={[styles.stageState, { color: isDone ? COLORS.mint : isCurrent ? trail.color : COLORS.muted }]}>
                  {isDone ? "FASE CONCLUÍDA" : isCurrent ? "VOCÊ ESTÁ AQUI" : "FASE BLOQUEADA"}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: COLORS.mint }]} /><Text style={styles.legendText}>Concluída</Text></View>
        <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: trail.color }]} /><Text style={styles.legendText}>Você está aqui</Text></View>
        <View style={styles.legendItem}><MaterialCommunityIcons name="lock-outline" size={12} color={COLORS.muted} /><Text style={styles.legendText}>Bloqueada</Text></View>
      </View>

      {selectedKey === "cursodev" ? (
        <InfoBanner icon="construction" tone="warning">A trilha oficial do curso.dev está em construção. Os dois primeiros marcos aparecem concluídos; “Impactando uma pessoa (Desafio)” é a próxima fase e ainda não está concluída. Os check-ins seguintes só avançam o caminho quando você os marcar.</InfoBanner>
      ) : (
        <InfoBanner icon="check-circle-outline">O marcador acompanha a próxima etapa. Conclua a tarefa na guia Check-in para abrir a fase seguinte; desmarcar o registro recalcula o mapa.</InfoBanner>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 13 },
  trackPicker: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  trackChip: { overflow: "hidden", flexGrow: 1, minWidth: "30%", minHeight: 40, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 13, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  trackChipText: { color: COLORS.muted, fontSize: 9, fontWeight: "800", flexShrink: 1 },
  progressCard: { gap: 11, backgroundColor: COLORS.ink },
  progressTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  progressCopy: { flex: 1, gap: 3 },
  progressKicker: { color: COLORS.gold, fontSize: 8, fontWeight: "900", letterSpacing: 1.3 },
  progressTitle: { color: COLORS.text, fontSize: 18, fontWeight: "900" },
  progressHint: { color: COLORS.muted, fontSize: 9, lineHeight: 14 },
  percentBadge: { minWidth: 48, minHeight: 42, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#20253A" },
  percentText: { fontSize: 12, fontWeight: "900" },
  progressTrack: { height: 7, borderRadius: 5, backgroundColor: "#3A4050", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5 },
  nextStep: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  nextStepText: { flex: 1, color: COLORS.muted, fontSize: 10, lineHeight: 15 },
  nextStepStrong: { color: COLORS.text, fontWeight: "900" },
  worldMap: { position: "relative", overflow: "hidden", borderRadius: 27, marginHorizontal: -3, borderWidth: 1, borderColor: "#45655C", backgroundColor: MAP_COLORS.grass },
  stageRow: { position: "absolute", left: 10, right: 10, minHeight: 78, alignItems: "center", gap: 8 },
  markerSlot: { width: 50, height: 58, alignItems: "center", justifyContent: "center" },
  currentMarker: { width: 50, height: 58, alignItems: "center", justifyContent: "center" },
  levelMarker: { width: 39, height: 39, borderRadius: 15, borderWidth: 2, borderColor: "#A2AEC1", backgroundColor: "#263548", alignItems: "center", justifyContent: "center" },
  lockedMarker: { borderColor: "#768298", backgroundColor: "#24313E" },
  stageCard: { flex: 1, minHeight: 73, justifyContent: "center", gap: 5, borderRadius: 16, borderWidth: 1, borderColor: "#496155", backgroundColor: "#17252BEF", paddingHorizontal: 10, paddingVertical: 8 },
  stageCardDone: { borderColor: "#6BAA83", backgroundColor: "#18312FEF" },
  stageTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 5 },
  stageGroup: { flex: 1, color: "#D0B782", fontSize: 7, fontWeight: "900", letterSpacing: 0.8 },
  stageTitle: { color: COLORS.text, fontSize: 10, fontWeight: "800", lineHeight: 14 },
  stageTitleDone: { color: "#B9F4D1" },
  stageState: { fontSize: 7, fontWeight: "900", letterSpacing: 0.7 },
  xpPill: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8, backgroundColor: "#193E3A", borderWidth: 1, borderColor: "#558B6C" },
  xpText: { color: "#C5F098", fontSize: 7, fontWeight: "900" },
  legend: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 14, paddingVertical: 1 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: COLORS.muted, fontSize: 8, fontWeight: "700" },
});
