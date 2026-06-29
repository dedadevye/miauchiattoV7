import { PropsWithChildren } from 'react';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';

export type PageTransitionProps = PropsWithChildren;

/**
 * Animação de entrada/saída de telas — equivalente a PageTransition.jsx (framer-motion).
 */
export function PageTransition({ children }: PageTransitionProps) {
  return (
    <Animated.View
      entering={FadeInDown.duration(500)}
      exiting={FadeOutUp.duration(500)}
      style={{ flex: 1 }}>
      {children}
    </Animated.View>
  );
}
