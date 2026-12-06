import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { Pressable, StyleSheet, Text } from 'react-native';
import { FeatureBadge } from '@/components/FeatureGrid';
import { Notice, Page, PageHeading } from '@/components/Page';
import { type Feature } from '@/navigation/destinations';
import { useTheme } from '@/theme/theme';

export function FeatureScreen({ feature }: { feature: Feature }) {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Page>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/explore')}
        style={({ pressed }) => [styles.back, { backgroundColor: pressed ? colors.soft : 'transparent' }]}
      >
        <ArrowLeft size={18} color={colors.accent} />
        <Text style={[styles.backLabel, { color: colors.accent }]}>Back</Text>
      </Pressable>
      <FeatureBadge feature={feature} />
      <PageHeading title={feature.label} description={feature.details} />
      <Notice title="Availability">{feature.availability}</Notice>
    </Page>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', minHeight: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  backLabel: { fontSize: 15, fontWeight: '700' },
});
