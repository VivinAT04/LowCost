import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/theme';

export function Page({ children }: PropsWithChildren) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

export function PageHeading({ title, description }: { title: string; description: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" role="heading" aria-level={1} style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: colors.muted }]}>{description}</Text>
    </View>
  );
}

export function Notice({ title, children }: PropsWithChildren<{ title: string }>) {
  const { colors } = useTheme();

  return (
    <View style={[styles.notice, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text accessibilityRole="header" role="heading" aria-level={2} style={[styles.noticeTitle, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: colors.muted }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingVertical: 24 },
  content: { width: '100%', maxWidth: 1200, alignSelf: 'center', gap: 24 },
  heading: { gap: 8 },
  title: { fontSize: 32, fontWeight: '800', letterSpacing: -0.9 },
  body: { fontSize: 16, lineHeight: 24, maxWidth: 680 },
  notice: { gap: 6, borderWidth: 1, borderRadius: 16, padding: 18 },
  noticeTitle: { fontSize: 17, fontWeight: '700' },
});
