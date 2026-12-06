import { Link } from 'expo-router';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import { StyleSheet, Text, View } from 'react-native';
import { LinkSurface } from '@/components/LinkSurface';
import { Entrance } from '@/components/motion';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { features, type Feature } from '@/navigation/destinations';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function FeatureBadge({ feature }: { feature: Feature }) {
  const { colors } = useTheme();

  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.badge, { backgroundColor: colors[feature.background] }]}>
      <feature.icon color={colors[feature.color]} size={20} strokeWidth={1.75} />
    </View>
  );
}

export function FeatureGrid({ directory = false }: { directory?: boolean }) {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const oneColumn = width < 310 || fontScale > 1.35;

  return (
    <View style={styles.grid}>
      {features.map((feature, index) => (
        <Entrance key={feature.href} delay={index * 28} style={[styles.cell, oneColumn && styles.fullCell]}>
          <Link href={feature.href} asChild>
            <LinkSurface
              accessibilityLabel={feature.label}
              accessibilityHint={directory ? feature.details : feature.description}
              style={StyleSheet.flatten([styles.card, { borderTopColor: colors[feature.color] }])}
            >
              <View style={styles.cardTop}>
                <FeatureBadge feature={feature} />
                <ArrowUpRight size={16} color={colors[feature.color]} strokeWidth={1.7} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={[type.label, { color: colors.text }]}>{feature.label}</Text>
                <Text style={[type.small, { color: colors.muted }]}>{directory ? feature.details : feature.description}</Text>
              </View>
            </LinkSurface>
          </Link>
        </Entrance>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  cell: { padding: 5, width: '50%' },
  fullCell: { width: '100%' },
  card: { flex: 1, minHeight: 106, paddingVertical: 10, paddingHorizontal: 12, gap: space.sm,
    borderRadius: radius.card, borderWidth: 1, borderTopWidth: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardCopy: { gap: 2 },
  badge: { width: 33, height: 33, borderRadius: radius.icon, alignItems: 'center', justifyContent: 'center' },
});
