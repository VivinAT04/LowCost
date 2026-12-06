import Database from 'lucide-react-native/icons/database';
import Laptop from 'lucide-react-native/icons/laptop';
import Moon from 'lucide-react-native/icons/moon';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Sun from 'lucide-react-native/icons/sun';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePressMotion } from '@/components/motion';
import { Page, PageHeading, SectionHeading } from '@/components/Page';
import { ServiceStatus } from '@/components/ServiceStatus';
import { selectionFeedback } from '@/lib/feedback';
import { radius, space, type } from '@/theme/tokens';
import { themeChoices, useTheme } from '@/theme/theme';

const options = {
  system: { label: 'System', icon: Laptop },
  light: { label: 'Light', icon: Sun },
  dark: { label: 'Dark', icon: Moon },
};

function ThemeOption({ choice }: { choice: keyof typeof options }) {
  const { colors, preference, setPreference } = useTheme();
  const { scale, setPressed } = usePressMotion();
  const selected = choice === preference;
  const { label, icon: Icon } = options[choice];

  return (
    <Animated.View style={[styles.optionWrap, { transform: [{ scale }] }]}>
      <Pressable accessibilityRole="button" aria-pressed={selected} accessibilityState={{ selected }}
        onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}
        onPress={() => {
          if (selected) return;
          selectionFeedback();
          setPreference(choice);
        }}
        style={({ pressed }) => [styles.option, {
          backgroundColor: selected ? colors.soft : pressed ? colors.raised : 'transparent',
          borderColor: selected ? colors.control : 'transparent',
        }]}>
        <Icon size={20} color={selected ? colors.accent : colors.muted} strokeWidth={1.75} />
        <Text style={[type.small, { color: colors.text, fontWeight: selected ? '700' : '500' }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const information = [
  { name: 'Privacy and permissions', icon: ShieldCheck, detail: 'No account is needed. This preview does not request your location or collect messages or links.' },
  { name: 'Data coverage and disclosures', icon: Database, detail: 'Live data is unavailable in this preview. Coverage, sources and affiliate links will be labelled where they apply.' },
] as const;

export default function SettingsScreen() {
  const { colors } = useTheme();

  return (
    <Page>
      <View style={styles.content}>
        <PageHeading title="Settings" description="Manage your appearance and review how LowCost handles data." />
        <View style={[styles.settings, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.section}>
            <SectionHeading>Appearance</SectionHeading>
            <Text style={[type.small, { color: colors.muted }]}>Your choice applies to this session.</Text>
            <View role="group" accessibilityLabel="Theme" style={[styles.options, { backgroundColor: colors.inset }]}>
              {themeChoices.map(choice => <ThemeOption key={choice} choice={choice} />)}
            </View>
          </View>
          <View style={[styles.section, styles.infoSection, { borderColor: colors.border }]}>
            <SectionHeading>About this preview</SectionHeading>
            {information.map(({ name, icon: Icon, detail }, index) => (
              <View key={name} style={[styles.infoRow, index > 0 && styles.divided, { borderColor: colors.border }]}>
                <View aria-hidden style={[styles.infoIcon, { backgroundColor: colors.goldSoft }]}>
                  <Icon size={18} color={colors.gold} strokeWidth={1.75} />
                </View>
                <View style={styles.infoCopy}>
                  <Text accessibilityRole="header" role="heading" aria-level={3} style={[type.label, { color: colors.text }]}>
                    {name}
                  </Text>
                  <Text style={[type.small, { color: colors.muted }]}>{detail}</Text>
                  {Icon === Database && <ServiceStatus />}
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 790, gap: space.lg },
  settings: { borderRadius: radius.card, borderWidth: 1 },
  section: { padding: space.lg, gap: space.sm },
  infoSection: { borderTopWidth: 1 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: radius.control, maxWidth: 440, marginTop: 4 },
  optionWrap: { flexGrow: 1, flexBasis: 64 },
  option: {
    minHeight: 53, padding: space.sm, alignItems: 'center', justifyContent: 'center',
    gap: space.xs, borderRadius: radius.control, borderWidth: 1,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.sm },
  divided: { borderTopWidth: 1, paddingTop: space.md },
  infoIcon: { width: 35, height: 35, borderRadius: radius.icon, alignItems: 'center', justifyContent: 'center' },
  infoCopy: { flex: 1, gap: 3 },
});
