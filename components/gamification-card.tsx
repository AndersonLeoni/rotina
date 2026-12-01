import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View, StyleSheet } from "react-native";
import { COLORS } from "@/components/ritmo-ui";
import type { GamificationStats } from "@/lib/gamification";

export function GamificationCard({ stats }: { stats: GamificationStats }) {
  return <View style={s.card}>
    <View style={s.top}>
      <View style={s.streak}><MaterialCommunityIcons name="fire" size={20} color={COLORS.gold}/><Text style={s.streakNum}>{stats.streakDays}</Text><Text style={s.streakLabel}>DIAS</Text></View>
      <View style={s.right}>
        <View style={s.levelRow}><Text style={s.level}>NÍVEL {stats.level}</Text><Text style={s.xp}>{stats.totalXp} XP</Text></View>
        <Text style={s.hint}>{stats.xpInLevel}/100 XP para o próximo nível</Text>
        <View style={s.track}><View style={[s.fill,{width:`${stats.levelProgress}%`}]}/></View>
        <Text style={s.hint}>Seu progresso cresce com cada ação concluída.</Text>
      </View>
    </View>
    <View style={s.badges}><Text style={s.badgeHeading}>CONQUISTAS · {stats.unlockedAchievements}/{stats.achievements.length}</Text><View style={s.pills}>{stats.achievements.map(a=><View key={a.id} style={[s.pill,!a.unlocked&&s.locked]}><MaterialCommunityIcons name={a.icon as never} size={13} color={a.unlocked?COLORS.gold:COLORS.muted}/><Text style={[s.pillText,!a.unlocked&&s.lockedText]}>{a.title}</Text></View>)}</View></View>
  </View>;
}
const s=StyleSheet.create({card:{backgroundColor:COLORS.ink,borderRadius:22,padding:16,gap:14,borderWidth:1,borderColor:"#303952"},top:{flexDirection:"row",alignItems:"center",gap:15},streak:{width:68,height:68,borderRadius:23,backgroundColor:"#2B3046",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#454B65"},streakNum:{color:COLORS.white,fontSize:20,fontWeight:"900",lineHeight:22},streakLabel:{color:COLORS.muted,fontSize:8,fontWeight:"800",letterSpacing:1},right:{flex:1,gap:5},levelRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},level:{color:COLORS.cyan,fontSize:12,fontWeight:"900",letterSpacing:1},xp:{color:COLORS.gold,fontSize:13,fontWeight:"900"},hint:{color:"#AAB1C5",fontSize:9},track:{height:7,backgroundColor:"#3A4058",borderRadius:5,overflow:"hidden",marginVertical:1},fill:{height:"100%",backgroundColor:COLORS.cyan,borderRadius:5},badges:{gap:8},badgeHeading:{color:"#AAB1C5",fontSize:8,fontWeight:"900",letterSpacing:1.2},pills:{flexDirection:"row",flexWrap:"wrap",gap:6},pill:{flexDirection:"row",alignItems:"center",gap:4,backgroundColor:"#30364E",borderRadius:11,paddingHorizontal:8,paddingVertical:6},pillText:{color:COLORS.white,fontSize:9,fontWeight:"700"},locked:{backgroundColor:"#252A3C"},lockedText:{color:COLORS.muted}});
