import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { usePressMotion } from '@/components/motion';
import { selectionFeedback } from '@/lib/feedback';
import { useTheme } from '@/theme/theme';

type Props = Omit<PressableProps, 'style'> & {
  style: StyleProp<ViewStyle>;
  kind?: 'card' | 'action' | 'primary';
};

export function LinkSurface({ style, kind = 'card', ...props }: Props) {
  const { colors } = useTheme();
  const { scale, setPressed } = usePressMotion();

  return (
    <Animated.View style={{ flex: kind === 'card' ? 1 : undefined, transform: [{ scale }] }}>
      <Pressable
        {...props}
        accessibilityRole="link"
        onPressIn={() => {
          setPressed(true);
          selectionFeedback();
        }}
        onPressOut={() => setPressed(false)}
        style={({ pressed }) => [
          kind === 'card' && {
            backgroundColor: pressed ? colors.raised : colors.surface,
            borderColor: pressed ? colors.control : colors.border,
          },
          kind === 'action' && { backgroundColor: pressed ? colors.inset : colors.soft },
          kind === 'primary' && { backgroundColor: pressed ? colors.control : colors.text },
          style,
        ]}
      />
    </Animated.View>
  );
}
