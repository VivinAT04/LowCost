import { Link } from 'expo-router';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { features, type Feature } from '@/navigation/destinations';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { useTheme } from '@/theme/theme';

export function FeatureBadge({ feature }: { feature: Feature }) {
  const { colors } = useTheme();

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.badge, { backgroundColor: colors[feature.background] }]}>
      <feature.icon color={colors[feature.color]} size={22} />
    </View>
  );
}

export function FeatureGrid() {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const columns = width >= 1220 && fontScale <= 1.25 ? 4 : width >= 600 && fontScale <= 1.6 ? 2 : 1;

  const compact = columns === 1;

  return (
    <View style={styles.grid}>
      {features.map((feature) => (
        <View key={feature.href} style={[styles.cell, { width: `${100 / columns}%` }]}>
          <Link href={feature.href} asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={feature.label}
              accessibilityHint={feature.description}
              style={StyleSheet.flatten([
                styles.card,
                compact && styles.compactCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ])}
            >
              {compact ? <FeatureBadge feature={feature} /> : (
                <View style={styles.cardTop}>
                  <FeatureBadge feature={feature} />
                  <ArrowUpRight size={18} color={colors.muted} />
                </View>
              )}
              <View style={[styles.cardCopy, compact && styles.compactCopy]}>
                <Text style={[styles.label, { color: colors.text }]}>{feature.label}</Text>
                <Text style={[styles.description, { color: colors.muted }]}>{feature.description}</Text>
              </View>
              {compact && <ArrowUpRight size={18} color={colors.muted} />}
            </Pressable>
          </Link>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -6 },
  cell: { padding: 6 },
  card: { flex: 1, padding: 16, borderRadius: 16, borderWidth: 1, gap: 14, minHeight: 112 },
  compactCard: { flexDirection: 'row', alignItems: 'center', minHeight: 78, padding: 12, gap: 12 },
  compactCopy: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardCopy: { gap: 4 },
  label: { fontSize: 17, fontWeight: '800' },
  description: { fontSize: 14, lineHeight: 21 },
});
