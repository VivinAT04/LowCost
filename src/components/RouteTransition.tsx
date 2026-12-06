import { usePathname } from 'expo-router';
import { useEffect, useRef, type PropsWithChildren } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { useMotionPreference } from '@/components/motion';

export function RouteTransition({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const progress = useRef(new Animated.Value(1)).current;
  const reduced = useMotionPreference();

  useEffect(() => {
    const moved = previous.current !== pathname;
    previous.current = pathname;
    progress.setValue(reduced === false && moved ? 0 : 1);
    if (reduced !== false || !moved) return;
    const animation = Animated.timing(progress, {
      toValue: 1, duration: 190, easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [pathname, progress, reduced]);

  return (
    <Animated.View style={{ flex: 1, opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }) }}>
      {children}
    </Animated.View>
  );
}
