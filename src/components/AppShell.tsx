import { Link, usePathname } from 'expo-router';
import { useEffect, useRef, type PropsWithChildren } from 'react';
import { Animated, Easing, Platform, Pressable, type PressableProps, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brand } from '@/components/Brand';
import { useMotionPreference, usePressMotion } from '@/components/motion';
import { RouteTransition } from '@/components/RouteTransition';
import { useLayoutDimensions } from '@/components/useLayoutDimensions';
import { selectionFeedback } from '@/lib/feedback';
import { features, mainDestinations } from '@/navigation/destinations';
import { brand, forest, radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

type Destination = (typeof mainDestinations)[number] | (typeof features)[number];

function Navigation({ desktop }: { desktop: boolean }) {
  const pathname = usePathname();

  function item(destination: Destination) {
    const active = pathname === destination.href;

    return (
      <Link key={destination.href} href={destination.href} asChild>
        <NavigationItem destination={destination} active={active} desktop={desktop} />
      </Link>
    );
  }

  return (
    <View role="navigation" aria-label="Main navigation" style={desktop ? styles.menu : styles.tabs}>
      {mainDestinations.map(item)}
      {desktop && (
        <View style={styles.toolMenu}>
          <Text style={[type.caption, styles.menuTitle]}>TOOLS</Text>
          {features.map(item)}
        </View>
      )}
    </View>
  );
}

function NavigationItem({
  destination, active, desktop, ...props
}: PressableProps & { destination: Destination; active: boolean; desktop: boolean }) {
  const { colors } = useTheme();
  const reduced = useMotionPreference();
  const { scale, setPressed } = usePressMotion();
  const selected = useRef(new Animated.Value(active ? 1 : 0)).current;
  const { label, icon: Icon } = destination;
  const ink = desktop ? (active ? brand.champagne : forest.muted)
    : active ? colors.accent : colors.muted;

  useEffect(() => {
    if (reduced !== false) {
      selected.setValue(active ? 1 : 0);
      return;
    }
    const animation = Animated.timing(selected, {
      toValue: active ? 1 : 0, duration: 150, easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [active, reduced, selected]);

  return (
    <Pressable
      {...props}
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPressIn={() => {
        setPressed(true);
        if (!active) selectionFeedback();
      }}
      onPressOut={() => setPressed(false)}
      aria-current={active ? 'page' : undefined}
      style={({ pressed }) => [
        styles.navLink, desktop ? styles.navDesktop : styles.navCompact,
        { backgroundColor: desktop
          ? (active || pressed ? forest.hover : 'transparent')
          : (pressed ? colors.inset : 'transparent') },
      ]}
    >
      <Animated.View aria-hidden style={[
        styles.activeLine, desktop && styles.desktopActiveLine,
        { opacity: selected, backgroundColor: desktop ? brand.champagne : colors.gold },
      ]} />
      <Animated.View style={[styles.navIcon, { transform: [{ scale }] }]}>
        <Icon size={desktop ? 18 : 20} color={ink} strokeWidth={active ? 2.15 : 1.75} />
      </Animated.View>
      <Text style={{ color: desktop ? (active ? brand.ivory : forest.muted) : ink,
        fontSize: desktop ? 14 : 11, fontWeight: active ? '700' : '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  const { width } = useLayoutDimensions();
  const desktop = Platform.OS === 'web' && width >= 960;
  const pathname = usePathname();
  const current = [...mainDestinations, ...features].find(({ href }) => href === pathname);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[
      styles.shell, { backgroundColor: colors.background, flexDirection: desktop ? 'row' : 'column' },
    ]}>
      {desktop && (
        <ScrollView style={styles.sidebar}>
          <View style={styles.sidebarInner}>
            <View style={styles.sidebarBrand}><Brand inverse /></View>
            <Navigation desktop />
          </View>
        </ScrollView>
      )}
      <View style={styles.main}>
        <View style={[styles.topBar, desktop && styles.desktopTopBar, { borderColor: colors.border }]}>
          {desktop
            ? <Text style={[styles.routeLabel, { color: colors.text }]}>{current?.label ?? 'LowCost'}</Text>
            : <Brand />}
        </View>
        <View style={styles.main} role="main">
          <RouteTransition>{children}</RouteTransition>
        </View>
      </View>
      {!desktop && (
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <View style={[styles.dock, { backgroundColor: colors.surface, borderColor: colors.border, boxShadow: colors.navShadow }]}>
            <Navigation desktop={false} />
          </View>
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  main: { flex: 1, minWidth: 0 },
  sidebar: { flexGrow: 0, width: 217, backgroundColor: forest.base },
  sidebarInner: { paddingHorizontal: 16, paddingVertical: 26, gap: space.xl },
  sidebarBrand: { paddingHorizontal: 10, paddingBottom: space.xl, borderBottomWidth: 1, borderBottomColor: forest.border },
  topBar: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: space.sm },
  desktopTopBar: { minHeight: 66, paddingHorizontal: 36, borderBottomWidth: 1 },
  routeLabel: { fontSize: 15, fontWeight: '700', width: '100%', maxWidth: 1220, alignSelf: 'center' },
  bottomBar: { paddingTop: 0 },
  dock: { width: '100%', alignSelf: 'center', paddingHorizontal: 12, paddingTop: 2, borderTopWidth: 1 },
  menu: { gap: space.xs },
  toolMenu: { borderTopWidth: 1, borderColor: forest.border, marginTop: space.lg, paddingTop: space.lg, gap: space.xs },
  menuTitle: { color: forest.muted, paddingHorizontal: space.md, marginBottom: space.xs },
  tabs: { flexDirection: 'row', gap: space.xs, maxWidth: 540, width: '100%', alignSelf: 'center' },
  navLink: { minHeight: 48, borderRadius: radius.control, alignItems: 'center' },
  navDesktop: { flexDirection: 'row', paddingHorizontal: space.md, gap: space.sm },
  navCompact: { flex: 1, minWidth: 0, justifyContent: 'center', paddingVertical: space.xs, gap: 2 },
  activeLine: { position: 'absolute', top: 0, alignSelf: 'center', width: 18, height: 2, borderRadius: 2 },
  desktopActiveLine: { left: 0, top: 12, width: 2, height: 22 },
  navIcon: { minWidth: 27, height: 22, alignItems: 'center', justifyContent: 'center' },
});
