import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View, StyleSheet } from "react-native";
import { COLORS } from "@/components/ritmo-ui";
import { RitmoAvatar, avatarForm } from "@/components/ritmo-avatar";
import type { GamificationStats } from "@/lib/gamification";

export function GamificationCard({ stats }: { stats: GamificationStats }) {
  const form = avatarForm(stats.level);
  return (
    <View style={s.card}>
      <View style={s.top}>
        <View style={s.character}>
          <RitmoAvatar level={stats.level} size={72} />
          <Text style={[s.form, stats.level >= 10 && s.formRadiant]}>{form.name}</Text>
        </View>
        <View style={s.right}>
          <View style={s.levelRow}><Text style={s.level}>NÍVEL {stats.level}</Text><Text style={s.xp}>{stats.totalXp} XP</Text></View>
          <Text style={s.hint}>{stats.xpInLevel}/100 XP para o próximo nível</Text>
          <View style={s.track}><View style={[s.fill, { width: `${stats.levelProgress}%` }]} /></View>
          <View style={s.streakLine}><MaterialCommunityIcons name="fire" size={15} color={COLORS.gold} /><Text style={s.streakNum}>{stats.streakDays}</Text><Text style={s.streakLabel}>dias de ritmo</Text></View>
          <Text style={s.hint}>Cada check-in fortalece sua jornada.</Text>
        </View>
      </View>
      <View style={s.badges}>
        <Text style={s.badgeHeading}>CONQUISTAS · {stats.unlockedAchievements}/{stats.achievements.length}</Text>
        <View style={s.pills}>{stats.achievements.map((achievement) => <View key={achievement.id} style={[s.pill, !achievement.unlocked && s.locked]}>
          <MaterialCommunityIcons name={achievement.icon as never} size={13} color={achievement.unlocked ? COLORS.gold : COLORS.muted} />
          <Text style={[s.pillText, !achievement.unlocked && s.lockedText]}>{achievement.title}</Text>
        </View>)}</View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: COLORS.ink, borderRadius: 22, padding: 14, gap: 13, borderWidth: 1, borderColor: "#303952" },
  top: { flexDirection: "row", alignItems: "center", gap: 9 },
  character: { width: 82, alignItems: "center", gap: 1 },
  form: { color: COLORS.teal, fontSize: 7, fontWeight: "900", textAlign: "center", letterSpacing: 0.4 },
  formRadiant: { color: COLORS.gold },
  right: { flex: 1, gap: 5 },
  levelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  level: { color: COLORS.cyan, fontSize: 12, fontWeight: "900", letterSpacing: 1 },
  xp: { color: COLORS.gold, fontSize: 13, fontWeight: "900" },
  hint: { color: "#AAB1C5", fontSize: 9 },
  track: { height: 7, backgroundColor: "#3A4058", borderRadius: 5, overflow: "hidden", marginVertical: 1 },
  fill: { height: "100%", backgroundColor: COLORS.cyan, borderRadius: 5 },
  streakLine: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 },
  streakNum: { color: COLORS.white, fontSize: 12, fontWeight: "900" },
  streakLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "700" },
  badges: { gap: 8 },
  badgeHeading: { color: "#AAB1C5", fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#30364E", borderRadius: 11, paddingHorizontal: 8, paddingVertical: 6 },
  pillText: { color: COLORS.white, fontSize: 9, fontWeight: "700" },
  locked: { backgroundColor: "#252A3C" },
  lockedText: { color: COLORS.muted },
});
