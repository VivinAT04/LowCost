import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Monogram } from '@/components/Brand';
import { FeatureGrid } from '@/components/FeatureGrid';
import { LinkSurface } from '@/components/LinkSurface';
import { Page, SectionHeading } from '@/components/Page';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { brand, forest, radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

const savings = [
  { label: 'Confirmed', value: 'None recorded' },
  { label: 'Potential', value: 'Unavailable' },
] as const;

function SavingsDashboard() {
  const { colors } = useTheme();

  return (
    <View style={[styles.ledger, { backgroundColor: colors.raised, borderColor: colors.border }]}>
      <View style={styles.ledgerTitle}>
        <SectionHeading>Your savings</SectionHeading>
        <Link href="/saved" asChild>
          <LinkSurface kind="action" accessibilityLabel="View saved items" style={styles.savedLink}>
            <Text style={[type.small, styles.savedText, { color: colors.accent }]}>Saved</Text>
            <ArrowRight size={14} color={colors.accent} />
          </LinkSurface>
        </Link>
      </View>
      <View style={[styles.metrics, { borderColor: colors.border }]}>
        {savings.map(({ label, value }) => (
          <View key={label} style={styles.metric}>
            <Text style={[type.small, { color: colors.muted }]}>{label}</Text>
            <Text style={[type.label, { color: colors.text }]}>{value}</Text>
          </View>
        ))}
      </View>
      <Text style={[type.small, { color: colors.muted }]}>Tracking is unavailable in this preview.</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const wide = width >= 1080 && fontScale <= 1.3;
  const showMark = width >= 365 && fontScale <= 1.2;

  return (
    <Page compact>
      <View style={[styles.hero, wide && styles.heroWide]}>
        <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="lowcost-home-forest" x1="0" y1="1" x2="1" y2="0">
                <Stop offset="0" stopColor={brand.forest} />
                <Stop offset="1" stopColor={isDark ? '#1D382C' : '#274D3B'} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#lowcost-home-forest)" />
          </Svg>
        </View>
        {showMark && (
          <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            pointerEvents="none" style={[styles.medallion, wide && styles.medallionWide]}>
            <View style={styles.ring}>
              <Monogram size={wide ? 116 : 68} color={brand.champagne} />
            </View>
          </View>
        )}
        <View style={styles.heroText}>
          <Text style={[type.caption, styles.heroLabel]}>FREE TO USE</Text>
          <Text accessibilityRole="header" role="heading" aria-level={1} accessibilityLabel="Live more. Spend less."
            style={[wide ? type.display : type.title, styles.heroTitle]}>
            {wide ? 'Live more. Spend less.' : 'Live more.\nSpend less.'}
          </Text>
          <Text style={[type.small, styles.heroDescription]}>
            Make smarter everyday choices, without a subscription.
          </Text>
        </View>
      </View>
      <View style={[styles.dashboard, wide && styles.dashboardWide]}>
        <View style={[styles.tools, wide && styles.toolsWide]}>
          <SectionHeading>Explore the tools</SectionHeading>
          <FeatureGrid />
        </View>
        <View style={[styles.summary, wide && styles.summaryWide]}>
          <SavingsDashboard />
          <Text style={[type.small, { color: colors.muted }]}>
            UK preview. Live prices, parking coverage and checks are unavailable.
          </Text>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: brand.forest, borderRadius: radius.hero, overflow: 'hidden',
    position: 'relative', justifyContent: 'center', paddingHorizontal: 19, paddingVertical: 19,
  },
  heroWide: { minHeight: 205, paddingHorizontal: 33, paddingVertical: space.xl },
  heroText: { gap: space.sm, alignSelf: 'flex-start' },
  heroLabel: { color: brand.champagne },
  heroTitle: { color: forest.text, maxWidth: 610 },
  heroDescription: { color: forest.muted, maxWidth: 315 },
  medallion: {
    position: 'absolute', right: -16, top: -20, opacity: 0.24, width: 128, height: 128,
    borderWidth: 1, borderColor: brand.champagne, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
  },
  medallionWide: { right: 48, top: -30, width: 254, height: 254, opacity: 0.51 },
  ring: {
    width: '81%', height: '81%', borderRadius: radius.pill, borderWidth: 1,
    borderColor: brand.champagne, justifyContent: 'center', alignItems: 'center',
  },
  dashboard: { gap: space.lg },
  dashboardWide: { flexDirection: 'row', gap: space.xl, alignItems: 'flex-start' },
  tools: { gap: space.sm },
  toolsWide: { flex: 2, minWidth: 0 },
  summary: { gap: space.md },
  summaryWide: { flex: 1, minWidth: 0, paddingTop: 40 },
  ledger: { paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.card, borderWidth: 1, gap: space.md },
  ledgerTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm, borderTopWidth: 1, paddingTop: space.md },
  metric: { flexGrow: 1, flexBasis: 100, gap: space.xs },
  savedLink: { paddingHorizontal: space.md, minHeight: 44, borderRadius: radius.control,
    flexDirection: 'row', alignItems: 'center', gap: space.xs },
  savedText: { fontWeight: '700' },
});
