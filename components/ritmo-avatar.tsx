import { View } from "react-native";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";

export function avatarForm(level: number) {
  if (level >= 10) return { name: "Forma radiante", tier: 2 };
  if (level >= 5) return { name: "Energia desperta", tier: 1 };
  return { name: "Aprendiz", tier: 0 };
}

export function RitmoAvatar({ level, size = 76 }: { level: number; size?: number }) {
  const form = avatarForm(level);
  const aura = form.tier === 2 ? "#A58BFF" : form.tier === 1 ? "#55D8B6" : "#43C7F1";
  const jacket = form.tier === 2 ? "#54407E" : form.tier === 1 ? "#286A68" : "#273654";
  const hair = form.tier === 2 ? "#F6CB70" : "#252A3B";
  const viewBox = "0 0 100 112";

  return (
    <View accessibilityLabel={`Personagem ${form.name}, nível ${level}`} style={{ width: size, height: size * 1.12, alignItems: "center", justifyContent: "center" }}>
      <Svg width="100%" height="100%" viewBox={viewBox} style={{ position: "absolute" }}>
        <Ellipse cx="50" cy="62" rx={form.tier === 2 ? 44 : 39} ry={form.tier === 2 ? 51 : 45} fill={aura} opacity={form.tier === 0 ? 0.12 : 0.2} />
        <Ellipse cx="50" cy="62" rx="35" ry="43" fill="none" stroke={aura} strokeWidth={form.tier === 2 ? 3 : 2} opacity="0.78" />
        {form.tier > 0 ? <Path d="M18 66 Q8 40 26 28 M82 66 Q92 40 74 28 M24 91 Q50 106 76 91" fill="none" stroke={aura} strokeWidth="2" strokeLinecap="round" opacity="0.8" /> : null}
        {form.tier === 2 ? <Path d="M50 3 L53 14 L64 9 L58 20 L70 23 L57 27 M12 53 L20 56 L16 65 M87 48 L80 53 L87 60" fill="none" stroke="#FFD36E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </Svg>
      <Svg width="86%" height="97%" viewBox={viewBox}>
        <Path d="M32 68 L28 94 L43 94 L49 74 L56 94 L72 94 L66 66" fill="#19233A" stroke="#10172A" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M31 91 L26 104 Q34 109 47 105 L44 94 M57 94 L59 105 Q72 109 79 102 L71 91" fill="#18233A" stroke="#10172A" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M35 48 Q24 52 22 70 L31 78 L40 67 M64 48 Q76 51 79 67 L70 76 L62 64" fill={jacket} stroke="#11182B" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M39 54 L37 79 L51 88 L64 78 L61 53 Q51 60 39 54" fill={jacket} stroke="#11182B" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M46 58 L51 66 L56 58 M51 66 L51 82" fill="none" stroke={form.tier === 2 ? "#FFD36E" : "#43C7F1"} strokeWidth="3" strokeLinecap="round" />
        <Path d="M39 46 L39 56 Q50 65 62 55 L61 43" fill="#D99773" stroke="#8F5E58" strokeWidth="2" />
        <Circle cx="50" cy="34" r="17" fill="#E8AB82" stroke="#9D6459" strokeWidth="2" />
        <Path d={form.tier === 2 ? "M34 34 L25 25 L36 26 L31 14 L43 23 L48 8 L55 22 L65 11 L63 27 L76 22 L67 35 Q63 22 52 23 Q42 22 34 34" : form.tier === 1 ? "M34 34 L26 25 L37 27 L34 15 L46 23 L51 10 L57 23 L69 16 L64 29 L76 26 L66 37 Q60 24 50 24 Q41 24 34 34" : "M34 35 L26 28 L37 28 L34 17 L46 24 L50 12 L56 24 L67 18 L63 30 L75 29 L66 38 Q59 25 50 25 Q41 25 34 35"} fill={hair} stroke="#121827" strokeWidth="2.5" strokeLinejoin="round" />
        <Path d="M41 38 Q45 35 48 38 M54 38 Q58 35 61 38" fill="none" stroke="#252A3B" strokeWidth="2" strokeLinecap="round" />
        <Circle cx="45" cy="39" r="1.7" fill="#16243C" /><Circle cx="57" cy="39" r="1.7" fill="#16243C" />
        <Path d="M47 46 Q51 49 55 46" fill="none" stroke="#984F4D" strokeWidth="1.8" strokeLinecap="round" />
        <Path d="M24 68 L17 65 M75 65 L82 62" stroke="#E8AB82" strokeWidth="6" strokeLinecap="round" />
        <Circle cx="84" cy="50" r={form.tier === 2 ? 6 : 5} fill={form.tier === 2 ? "#FFD36E" : aura} />
        <Circle cx="84" cy="50" r="9" fill="none" stroke={aura} strokeWidth="1.5" opacity="0.7" />
        {form.tier > 0 ? <Path d="M15 39 L18 34 L21 39 L26 41 L21 43 L18 48 L15 43 L10 41 Z M76 17 L78 13 L80 17 L84 19 L80 21 L78 25 L76 21 L72 19 Z" fill={form.tier === 2 ? "#FFD36E" : aura} /> : null}
      </Svg>
    </View>
  );
}
