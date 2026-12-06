import { Slot } from 'expo-router';
import { StatusBar, View } from 'react-native';
import { AppShell } from '@/components/AppShell';
import { LaunchMark } from '@/components/LaunchMark';
import { MotionProvider } from '@/components/motion';
import { ServiceStatusProvider } from '@/services/serviceStatus';
import { ThemeProvider, useTheme } from '@/theme/theme';

function ThemedShell() {
  const { colors, isDark } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppShell>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Slot />
      </AppShell>
      <LaunchMark />
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <MotionProvider>
        <ServiceStatusProvider>
          <ThemedShell />
        </ServiceStatusProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}
