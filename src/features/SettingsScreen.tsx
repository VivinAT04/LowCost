import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Notice, Page, PageHeading } from '@/components/Page';
import { themeChoices, useTheme } from '@/theme/theme';

const labels = { system: 'System', light: 'Light', dark: 'Dark' };

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useTheme();

  return (
    <Page>
      <PageHeading title="Settings" description="Manage how LowCost looks during this session." />
      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text accessibilityRole="header" role="heading" aria-level={2}
          style={[styles.title, { color: colors.text }]}>
          Appearance
        </Text>
        <View role="group" accessibilityLabel="Theme" style={styles.options}>
          {themeChoices.map((choice) => {
            const selected = choice === preference;

            return (
              <Pressable key={choice} accessibilityRole="button" aria-pressed={selected} accessibilityState={{ selected }}
                onPress={() => setPreference(choice)}
                style={[
                  styles.option,
                  {
                    backgroundColor: selected ? colors.soft : colors.surface,
                    borderColor: selected ? colors.accent : colors.control,
                  },
                ]}>
                <Text style={[styles.label, { color: colors.text, fontWeight: selected ? '800' : '500' }]}>
                  {labels[choice]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Notice title="Privacy and permissions">
        No account is required. This preview does not request your location or collect messages, links or feedback.
      </Notice>
      <Notice title="Data coverage and disclosures">
        Live data is unavailable in this preview. Coverage, sources and any affiliate links will be labelled where they apply.
      </Notice>
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 12 },
  title: { fontSize: 17, fontWeight: '800' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { borderWidth: 1, borderRadius: 12, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  label: { fontSize: 15 },
});
