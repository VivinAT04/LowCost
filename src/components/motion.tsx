import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

const MotionContext = createContext<boolean | null>(null);
const useNativeDriver = Platform.OS !== 'web';

export function MotionProvider({ children }: PropsWithChildren) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    let changed = false;
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      changed = true;
      setReduced(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted && !changed) setReduced(enabled);
    }).catch(() => { if (mounted && !changed) setReduced(true); });
    return () => {
      mounted = false;
      listener?.remove();
    };
  }, []);

  return <MotionContext.Provider value={reduced}>{children}</MotionContext.Provider>;
}

export function useMotionPreference() {
  return useContext(MotionContext);
}

export function usePressMotion() {
  const reduced = useMotionPreference();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced !== false) scale.setValue(1);
    return () => scale.stopAnimation();
  }, [reduced, scale]);

  function setPressed(pressed: boolean) {
    if (reduced !== false) return;
    Animated.timing(scale, {
      toValue: pressed ? 0.975 : 1,
      duration: pressed ? 105 : 145,
      easing: Easing.out(Easing.cubic),
      isInteraction: false,
      useNativeDriver,
    }).start();
  }

  return { scale, setPressed };
}

export function Entrance({ children, delay = 0, style }: PropsWithChildren<{ delay?: number; style?: StyleProp<ViewStyle> }>) {
  const reduced = useMotionPreference();
  const played = useRef(false);
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced !== false) {
      progress.setValue(1);
      return;
    }
    if (played.current) return;
    played.current = true;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1, delay, duration: 240, isInteraction: false,
      easing: Easing.out(Easing.cubic), useNativeDriver,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, progress, reduced]);

  return (
    <Animated.View style={[style, {
      opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1] }),
      transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [5, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}
