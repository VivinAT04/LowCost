import Bookmark from 'lucide-react-native/icons/bookmark';
import { StyleSheet, Text, View } from 'react-native';
import { ActionLink } from '@/components/ActionLink';
import { Page, PageHeading, SectionHeading, Surface } from '@/components/Page';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export default function SavedRoute() {
  const { colors } = useTheme();

  return (
    <Page>
      <PageHeading title="Saved" description="Products, places and alternatives to come back to." />
      <Surface style={styles.empty}>
        <View style={[styles.icon, { backgroundColor: colors.goldSoft }]}>
          <Bookmark color={colors.gold} size={30} strokeWidth={1.65} />
        </View>
        <SectionHeading>Nothing saved yet</SectionHeading>
        <Text style={[type.body, styles.copy, { color: colors.muted }]}>
          Favourites will appear here once saving is available.
        </Text>
        <View style={styles.action}><ActionLink href="/explore" label="Browse tools" prominent /></View>
      </Surface>
    </Page>
  );
}

const styles = StyleSheet.create({
  empty: { width: '100%', maxWidth: 690, minHeight: 268, alignItems: 'center', justifyContent: 'center', gap: space.md, borderRadius: radius.hero },
  icon: { width: 58, height: 58, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center' },
  copy: { textAlign: 'center' },
  action: { marginTop: space.sm },
});
