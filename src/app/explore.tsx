import { StyleSheet, View } from 'react-native';
import { FeatureGrid } from '@/components/FeatureGrid';
import { Page, PageHeading, SectionHeading } from '@/components/Page';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export default function ExploreRoute() {
  const { colors } = useTheme();

  return (
    <Page>
      <View style={[styles.intro, { borderBottomColor: colors.border }]}>
        <PageHeading title="Explore" description="Four free tools to help you decide what’s worth paying for." />
      </View>
      <View style={styles.directory}>
        <SectionHeading>All tools</SectionHeading>
        <FeatureGrid directory />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { borderBottomWidth: 1, paddingBottom: space.lg },
  directory: { gap: space.md },
});
