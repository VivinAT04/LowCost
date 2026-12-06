import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import Globe2 from 'lucide-react-native/icons/globe-2';
import Wallet from 'lucide-react-native/icons/wallet';
import { StyleSheet, Text, View } from 'react-native';
import { FeatureGrid } from '@/components/FeatureGrid';
import { Page } from '@/components/Page';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { useTheme } from '@/theme/theme';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const showArtwork = width >= 720 && fontScale <= 1.25;

  return (
    <Page>
      <View style={[styles.hero, { padding: showArtwork ? 36 : 24 }]}>
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" role="heading" aria-level={1}
            style={[styles.title, { fontSize: showArtwork ? 44 : 32 }]}>
            Never pay more than you need to.
          </Text>
          <Text style={styles.intro}>
            Compare prices, find parking, spot scams and discover free alternatives in one place.
          </Text>
        </View>
        {showArtwork && (
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.artwork}>
            <View style={styles.ring} />
            <View style={styles.innerRing} />
            <View style={styles.artTile}>
              <ArrowUpRight size={72} strokeWidth={1.5} color="#104B39" />
            </View>
          </View>
        )}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" role="heading" aria-level={2}
          style={[styles.sectionTitle, { color: colors.text }]}>
          Explore the tools
        </Text>
        <FeatureGrid />
      </View>
      <View style={[styles.savings, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.icon, { backgroundColor: colors.soft }]}>
          <Wallet size={21} color={colors.accent} />
        </View>
        <View style={styles.savingsCopy}>
          <Text accessibilityRole="header" role="heading" aria-level={2}
            style={[styles.savingsTitle, { color: colors.text }]}>
            Your savings
          </Text>
          <Text style={[styles.note, { color: colors.muted }]}>Start discovering ways to save.</Text>
        </View>
      </View>
      <View style={styles.coverage}>
        <Globe2 size={17} color={colors.accent} />
        <Text style={[styles.coverageText, styles.note, { color: colors.muted }]}>
          Built for the UK. Live prices, parking coverage and checks are unavailable in this preview.
        </Text>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: '#104B39', flexDirection: 'row', alignItems: 'center', gap: 24, borderRadius: 20, overflow: 'hidden' },
  heroCopy: { flex: 1, gap: 12 },
  title: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -1.2, maxWidth: 520 },
  intro: { color: '#DCF3E7', fontSize: 16, lineHeight: 24, maxWidth: 460 },
  artwork: { width: 190, height: 170, justifyContent: 'center', alignItems: 'center' },
  ring: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: '#529A7D' },
  innerRing: { position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 1, borderColor: '#529A7D' },
  artTile: {
    width: 106, height: 106, borderRadius: 27, backgroundColor: '#B9EBCD',
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }],
  },
  section: { gap: 12 },
  sectionTitle: { fontSize: 23, letterSpacing: -0.35, fontWeight: '800' },
  savings: { borderRadius: 16, borderWidth: 1, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { borderRadius: 12, width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  savingsCopy: { flex: 1, gap: 3 },
  savingsTitle: { fontSize: 17, fontWeight: '800' },
  note: { fontSize: 14, lineHeight: 21 },
  coverage: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  coverageText: { flex: 1 },
});
