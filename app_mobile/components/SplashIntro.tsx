import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';

import { MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

type PawPart = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotation?: number;
  delay: number;
};

// 4 dedinhos + a almofada central, desenhados em sequência (dedinhos primeiro).
const PAW_PARTS: PawPart[] = [
  { cx: 26, cy: 46, rx: 11, ry: 14, rotation: -25, delay: 0 },
  { cx: 48, cy: 24, rx: 11, ry: 14, rotation: -6, delay: 140 },
  { cx: 74, cy: 24, rx: 11, ry: 14, rotation: 6, delay: 280 },
  { cx: 96, cy: 46, rx: 11, ry: 14, rotation: 25, delay: 420 },
  { cx: 60, cy: 80, rx: 25, ry: 20, delay: 600 },
];

const DRAW_DURATION = 480;

/** Aproximação de Ramanujan para o perímetro de uma elipse. */
function ellipseCircumference(rx: number, ry: number) {
  const h = Math.pow(rx - ry, 2) / Math.pow(rx + ry, 2);
  return Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
}

export type SplashIntroProps = {
  /** Chamado quando a animação termina (ou quando o usuário toca pra pular). */
  onFinish: () => void;
};

/** Tela de abertura: a patinha do Miauchiatto se desenha e o nome surge depois. */
export function SplashIntro({ onFinish }: SplashIntroProps) {
  const { colors } = useTheme();

  const progressRefs = useRef(PAW_PARTS.map(() => new Animated.Value(0))).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const finishedRef = useRef(false);

  useEffect(() => {
    const drawAnimations = PAW_PARTS.map((part, i) =>
      Animated.timing(progressRefs[i], {
        toValue: 1,
        duration: DRAW_DURATION,
        delay: part.delay,
        useNativeDriver: false, // strokeDashoffset/fillOpacity em SVG não suportam native driver
      }),
    );

    Animated.sequence([
      Animated.parallel(drawAnimations),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.delay(500),
    ]).start(() => finish());

    // Garantia: se algo travar, não prende o usuário na splash pra sempre.
    const safetyTimeout = setTimeout(finish, 4500);
    return () => clearTimeout(safetyTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;

    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => onFinish());
  }

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={finish}>
      <Animated.View
        style={[styles.container, { backgroundColor: colors.bege, opacity: containerOpacity }]}>
        <Svg width={140} height={128} viewBox="0 0 120 108">
          {PAW_PARTS.map((part, i) => {
            const circumference = ellipseCircumference(part.rx, part.ry);
            const strokeDashoffset = progressRefs[i].interpolate({
              inputRange: [0, 1],
              outputRange: [circumference, 0],
            });

            return (
              <AnimatedEllipse
                key={i}
                cx={part.cx}
                cy={part.cy}
                rx={part.rx}
                ry={part.ry}
                rotation={part.rotation ?? 0}
                originX={part.cx}
                originY={part.cy}
                stroke={colors.marrom}
                strokeWidth={4}
                strokeDasharray={`${circumference}`}
                strokeDashoffset={strokeDashoffset}
                fill={colors.rosa}
                fillOpacity={progressRefs[i]}
              />
            );
          })}
        </Svg>

        <Animated.Text
          style={[styles.logoText, { color: colors.marrom, opacity: textOpacity }]}>
          Miauchiatto
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    marginTop: 18,
    fontSize: 28,
    fontFamily: MiauchiattoFonts.serif,
  },
});
