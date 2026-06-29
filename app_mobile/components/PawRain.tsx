import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';

const PAW_COUNT = 18;
const PAW_COLORS = ['#3E2723', '#6D4C41', '#8D6E63', '#A1887F'];

type Paw = {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  rotation: number;
};

export type PawRainProps = {
  /** Quando true, dispara a animação. O componente se "auto-desmonta" via onFinish. */
  visible: boolean;
  /** Chamado quando a última patinha termina de cair, para o pai poder setar visible=false. */
  onFinish?: () => void;
};

/** Easter egg: chuva de patinhas caindo pela tela, do topo até o fim. */
export function PawRain({ visible, onFinish }: PawRainProps) {
  const { height: screenHeight, width: screenWidth } = useMemo(() => Dimensions.get('window'), []);

  const paws = useMemo<Paw[]>(() => {
    if (!visible) return [];

    return Array.from({ length: PAW_COUNT }, (_, i) => ({
      id: i,
      left: Math.random() * Math.max(screenWidth - 30, 0),
      size: 18 + Math.random() * 16,
      delay: Math.random() * 400,
      duration: 1800 + Math.random() * 900,
      color: PAW_COLORS[i % PAW_COLORS.length],
      rotation: Math.random() * 60 - 30,
    }));
  }, [visible, screenWidth]);

  if (!visible || paws.length === 0) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {paws.map((paw, index) => (
        <FallingPaw
          key={paw.id}
          paw={paw}
          screenHeight={screenHeight}
          onFinish={index === paws.length - 1 ? onFinish : undefined}
        />
      ))}
    </View>
  );
}

function FallingPaw({
  paw,
  screenHeight,
  onFinish,
}: {
  paw: Paw;
  screenHeight: number;
  onFinish?: () => void;
}) {
  const translateY = useRef(new Animated.Value(-40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fallDuration = paw.duration;

    const animation = Animated.sequence([
      Animated.delay(paw.delay),
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: screenHeight + 40,
          duration: fallDuration,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: Math.max(fallDuration - 500, 0),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]),
      ]),
    ]);

    animation.start(({ finished }) => {
      if (finished) onFinish?.();
    });

    return () => animation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={[
        styles.paw,
        {
          left: paw.left,
          opacity,
          transform: [{ translateY }, { rotate: `${paw.rotation}deg` }],
        },
      ]}>
      <FontAwesome5 name="paw" size={paw.size} color={paw.color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  paw: {
    position: 'absolute',
    top: 0,
  },
});
