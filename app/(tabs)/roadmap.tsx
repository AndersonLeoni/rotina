import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { AppPage, COLORS, InfoBanner, PageHeader, Surface } from "@/components/ritmo-ui";
import { ROADMAP } from "@/lib/study-plan";
import { FutureMap } from "@/components/future-map";

const TRACKS = [
  { key: "course", label: "CURSO.DEV /IA", icon: "head-cog-outline", color: COLORS.teal },
  { key: "dio", label: "DIO · FUNDAMENTOS", icon: "code-braces", color: COLORS.lilac },
  { key: "leadership", label: "LIDERANÇA / ESTRATÉGIA", icon: "compass-outline", color: "#6A7E5A" },
  { key: "delivery", label: "ENTREGA PRÁTICA", icon: "rocket-launch-outline", color: COLORS.coral },
] as const;

export default function RoadmapScreen() {
  return (
    <AppPage>
      <PageHeader eyebrow="horizonte de formação" title="Roadmap" subtitle="12 meses como guia de foco — não como prazo automático para avançar." />
      <View style={styles.introStrip}>
        <View style={styles.introIcon}><MaterialCommunityIcons name="timeline-clock-outline" size={20} color={COLORS.white} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.introTitle}>Avance com evidência</Text>
          <Text style={styles.introCopy}>Explique o conceito, demonstre algo funcionando e registre dúvidas ou limitações.</Text>
        </View>
      </View>
      <View style={styles.roadmapLine}>
        {ROADMAP.map((period, index) => (
          <View key={period.period} style={styles.periodRow}>
            <View style={styles.timeline}>
              <View style={[styles.timelineDot, index === ROADMAP.length - 1 && styles.timelineDotLast]}><Text style={styles.timelineNumber}>{String(index + 1).padStart(2, "0")}</Text></View>
              {index < ROADMAP.length - 1 ? <View style={styles.timelineStem} /> : null}
            </View>
            <Surface style={styles.periodCard}>
              <Text style={styles.periodLabel}>{period.period.toUpperCase()}</Text>
              <Text style={styles.periodHeading}>{index === 0 ? "Construir fundamentos" : index === 1 ? "Elevar qualidade" : index === 2 ? "Orquestrar e governar" : "Demonstrar impacto"}</Text>
              <View style={styles.trackList}>
                {TRACKS.map((track) => (
                  <View key={track.key} style={styles.trackRow}>
                    <View style={[styles.trackIcon, { backgroundColor: `${track.color}18` }]}>
                      <MaterialCommunityIcons name={track.icon as never} size={16} color={track.color} />
                    </View>
                    <View style={styles.trackCopy}>
                      <Text style={[styles.trackLabel, { color: track.color }]}>{track.label}</Text>
                      <Text style={styles.trackText}>{period[track.key]}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Surface>
          </View>
        ))}
      </View>
      <InfoBanner icon="account-check-outline">Critério de avanço: não avançar só porque o mês terminou. Avançar quando conseguir explicar o conceito, demonstrar algo funcionando e registrar dúvidas ou limitações.</InfoBanner>
      <FutureMap />
      <Text style={styles.footnote}>O cronograma é um horizonte de acompanhamento. O curso.dev /ia não publica uma carga horária total fixa.</Text>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  introStrip: { borderRadius: 18, backgroundColor: COLORS.ink, padding: 15, flexDirection: "row", gap: 12, alignItems: "center" },
  introIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: "#314354", alignItems: "center", justifyContent: "center" },
  introTitle: { color: COLORS.white, fontSize: 13, fontWeight: "800" },
  introCopy: { color: "#B8C1C4", fontSize: 11, lineHeight: 16, marginTop: 4 },
  roadmapLine: { gap: 0 },
  periodRow: { flexDirection: "row", alignItems: "stretch", gap: 10 },
  timeline: { width: 38, alignItems: "center" },
  timelineDot: { width: 33, height: 33, borderRadius: 12, backgroundColor: COLORS.coral, alignItems: "center", justifyContent: "center", zIndex: 1, marginTop: 15 },
  timelineDotLast: { backgroundColor: COLORS.ink },
  timelineNumber: { color: COLORS.white, fontSize: 9, fontWeight: "900" },
  timelineStem: { position: "absolute", top: 47, bottom: -4, left: 18, width: 2, backgroundColor: "#D8D4CA" },
  periodCard: { flex: 1, padding: 14, marginTop: 10, marginBottom: 8, gap: 10 },
  periodLabel: { color: COLORS.coral, fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  periodHeading: { color: COLORS.text, fontFamily: "serif", fontSize: 20, fontWeight: "700" },
  trackList: { gap: 11, marginTop: 2 },
  trackRow: { flexDirection: "row", alignItems: "flex-start", gap: 9 },
  trackIcon: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 1 },
  trackCopy: { flex: 1, gap: 3 },
  trackLabel: { fontSize: 8, fontWeight: "900", letterSpacing: 1.05 },
  trackText: { color: COLORS.text, fontSize: 11, lineHeight: 17 },
  footnote: { color: COLORS.muted, fontSize: 10, lineHeight: 16, textAlign: "center", marginHorizontal: 5 },
});
