import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function Page({ children, compact = false }: PropsWithChildren<{ compact?: boolean }>) {
  const { width } = useLayoutDimensions();

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[
      styles.scrollContent, width >= 700 && styles.wideContent, compact && width < 700 && styles.compactScroll,
    ]}>
      <View style={[styles.content, compact && styles.compactContent]}>{children}</View>
    </ScrollView>
  );
}

export function PageHeading({ title, description }: { title: string; description: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" role="heading" aria-level={1} style={[type.title, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[type.body, styles.description, { color: colors.muted }]}>{description}</Text>
    </View>
  );
}

export function SectionHeading({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  return (
    <Text accessibilityRole="header" role="heading" aria-level={2} style={[type.section, { color: colors.text }]}>
      {children}
    </Text>
  );
}

export function Surface({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { colors } = useTheme();
  return (
    <View style={[styles.surface, { backgroundColor: colors.surface, borderColor: colors.border, boxShadow: colors.cardShadow }, style]}>
      {children}
    </View>
  );
}

export function Notice({ title, children }: PropsWithChildren<{ title: string }>) {
  const { colors } = useTheme();

  return (
    <Surface>
      <Text accessibilityRole="header" role="heading" aria-level={2} style={[type.label, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[type.body, { color: colors.muted }]}>{children}</Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: space.xxl },
  compactScroll: { paddingTop: 10 },
  compactContent: { gap: space.lg },
  wideContent: { paddingHorizontal: 36, paddingTop: space.xxl },
  content: { width: '100%', maxWidth: 1220, alignSelf: 'center', gap: space.xl },
  heading: { gap: space.sm, marginBottom: space.xs },
  description: { maxWidth: 570 },
  surface: { borderWidth: 1, borderRadius: radius.card, borderCurve: 'continuous', padding: space.xl, gap: space.sm },
});
