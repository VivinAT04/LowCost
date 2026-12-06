import { Slot } from 'expo-router';
import { StatusBar } from 'react-native';
import { AppShell } from '@/components/AppShell';
import { ThemeProvider, useTheme } from '@/theme/theme';

function ThemedShell() {
  const { isDark } = useTheme();

  return (
    <AppShell>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Slot />
    </AppShell>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ThemedShell />
    </ThemeProvider>
  );
}
