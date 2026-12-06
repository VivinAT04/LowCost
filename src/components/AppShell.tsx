import { Link, usePathname } from 'expo-router';
import { type PropsWithChildren } from 'react';
import { Platform, Pressable, type PressableProps, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brand } from '@/components/Brand';
import { features, mainDestinations } from '@/navigation/destinations';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { useTheme } from '@/theme/theme';

type Destination = (typeof mainDestinations)[number] | (typeof features)[number];

function Navigation({ desktop }: { desktop: boolean }) {
  const pathname = usePathname();
  const { colors } = useTheme();

  function item({ href, label, icon: Icon }: Destination) {
    const active = pathname === href;
    const color = active ? colors.accent : colors.muted;

    return (
      <Link key={href} href={href} asChild>
        <TextLink
          label={label}
          active={active}
          desktop={desktop}
          color={color}
          background={active ? colors.soft : 'transparent'}
          Icon={Icon}
        />
      </Link>
    );
  }

  return (
    <View role="navigation" aria-label="Main navigation" style={desktop ? styles.menu : styles.tabs}>
      {mainDestinations.map(item)}
      {desktop && (
        <View style={[styles.featureMenu, { borderTopColor: colors.border }]}>
          <Text style={[styles.menuTitle, { color: colors.muted }]}>Tools</Text>
          {features.map(item)}
        </View>
      )}
    </View>
  );
}

function TextLink({
  label, active, desktop, color, background, Icon, ...props
}: PressableProps & {
  label: string; active: boolean; desktop: boolean; color: string; background: string; Icon: Destination['icon'];
}) {
  return (
    <Pressable
      {...props}
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      aria-current={active ? 'page' : undefined}
      style={({ pressed }) => [
        styles.navLink, desktop ? styles.navDesktop : styles.navCompact,
        { backgroundColor: background, opacity: pressed ? 0.72 : 1 },
      ]}
    >
      <Icon size={18} color={color} />
      <Text style={{ color, fontSize: desktop ? 14 : 12, fontWeight: active ? '800' : '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  const { width } = useLayoutDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;

  return (
    <SafeAreaView style={[styles.shell, { backgroundColor: colors.background, flexDirection: desktop ? 'row' : 'column' }]}>
      {desktop ? (
        <ScrollView style={[styles.sidebar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sidebarInner}>
            <Brand />
            <Navigation desktop />
          </View>
        </ScrollView>
      ) : (
        <View style={[styles.topBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Brand />
        </View>
      )}
      <View style={styles.main} role="main">{children}</View>
      {!desktop && (
        <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Navigation desktop={false} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  main: { flex: 1, minWidth: 0 },
  sidebar: { flexGrow: 0, width: 226, borderRightWidth: 1 },
  sidebarInner: { paddingHorizontal: 18, paddingVertical: 28, gap: 32 },
  topBar: { paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1 },
  bottomBar: { borderTopWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  menu: { gap: 4 },
  featureMenu: { borderTopWidth: 1, marginTop: 16, paddingTop: 16, gap: 4 },
  menuTitle: { fontSize: 12, fontWeight: '700', paddingHorizontal: 12, marginBottom: 4 },
  tabs: { flexDirection: 'row', gap: 4 },
  navLink: { minHeight: 48, borderRadius: 12, alignItems: 'center', gap: 6 },
  navDesktop: { flexDirection: 'row', paddingHorizontal: 12, gap: 12 },
  navCompact: { flex: 1, justifyContent: 'center', paddingVertical: 4 },
});
