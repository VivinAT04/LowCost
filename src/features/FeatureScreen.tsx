import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Info from 'lucide-react-native/icons/info';
import { Pressable, StyleSheet, View, Text } from 'react-native';
import { FeatureBadge } from '@/components/FeatureGrid';
import { Page, PageHeading, Surface } from '@/components/Page';
import { ServiceStatus } from '@/components/ServiceStatus';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { selectionFeedback } from '@/lib/feedback';
import { type Feature } from '@/navigation/destinations';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function FeatureScreen({ feature }: { feature: Feature }) {
  const router = useRouter();
  const { width, fontScale } = useLayoutDimensions();
  const { colors } = useTheme();
  const tint = colors[feature.background];
  const ink = colors[feature.color];
  const wide = width >= 1060 && fontScale <= 1.3;

  function goBack() {
    selectionFeedback();
    if (router.canGoBack()) router.back();
    else router.replace('/explore');
  }

  return (
    <Page>
      <Pressable accessibilityRole="button" onPress={goBack}
        style={({ pressed }) => [styles.back, { backgroundColor: pressed ? colors.soft : colors.surface, borderColor: colors.border }]}>
        <ArrowLeft size={17} color={colors.accent} />
        <Text style={[type.label, { color: colors.accent }]}>Back</Text>
      </Pressable>
      <View style={[styles.layout, wide && styles.layoutWide]}>
        <Surface style={[styles.intro, wide && styles.introWide, { borderTopColor: ink }]}>
          <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={[styles.art, { backgroundColor: tint }]}>
            <feature.icon size={121} color={ink} strokeWidth={0.85} />
          </View>
          <FeatureBadge feature={feature} />
          <PageHeading title={feature.label} description={feature.details} />
        </Surface>
        <Surface style={[styles.availability, wide && styles.availabilityWide, { backgroundColor: colors.raised }]}>
          <View style={[styles.info, { backgroundColor: tint }]}>
            <Info size={20} color={ink} />
          </View>
          <View style={styles.copy}>
            <Text accessibilityRole="header" role="heading" aria-level={2} style={[type.label, { color: colors.text }]}>
              Availability
            </Text>
            <Text style={[type.body, { color: colors.muted }]}>{feature.availability}</Text>
            <ServiceStatus module={feature.module} />
          </View>
        </Surface>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: 'flex-start', minHeight: 48, borderRadius: radius.control, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md,
  },
  layout: { gap: space.lg },
  layoutWide: { flexDirection: 'row', alignItems: 'stretch' },
  intro: { borderRadius: radius.card, borderTopWidth: 2, minHeight: 192, padding: space.xl, gap: space.lg, overflow: 'hidden' },
  introWide: { flex: 2.2, minHeight: 240, justifyContent: 'center', padding: space.xxl },
  art: {
    position: 'absolute', right: -80, bottom: -84, width: 202, height: 202,
    borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', opacity: 0.19,
  },
  availability: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg },
  availabilityWide: { flex: 1, flexDirection: 'column', justifyContent: 'center' },
  info: { width: 42, height: 42, borderRadius: radius.icon, alignItems: 'center', justifyContent: 'center' },
  copy: { flexShrink: 1, gap: space.xs },
});
