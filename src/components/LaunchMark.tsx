import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import { Monogram } from '@/components/Brand';
import { useMotionPreference } from '@/components/motion';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function LaunchMark() {
  const reduced = useMotionPreference();
  const { isDark } = useTheme();
  const [visible, setVisible] = useState(false);
  const played = useRef(false);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (Platform.OS === 'web' || reduced !== false) {
      setVisible(false);
      return;
    }
    if (played.current) return;
    played.current = true;
    setVisible(true);
    const fade = Animated.timing(opacity, {
      toValue: 0, duration: 400, easing: Easing.out(Easing.cubic),
      useNativeDriver: true, isInteraction: false,
    });
    fade.start(({ finished }) => { if (finished) setVisible(false); });
    return () => fade.stop();
  }, [opacity, reduced]);

  if (!visible || reduced !== false) return null;
  return (
    <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants"
      style={[styles.overlay, { opacity, backgroundColor: isDark ? brand.night : brand.ivory }]}>
      <Monogram size={96} color={isDark ? brand.champagne : brand.forest} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
});
