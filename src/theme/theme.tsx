import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

const light = {
  background: '#F5F8F6', surface: '#FFFFFF', text: '#142A23', muted: '#53675D',
  border: '#D7E2DA', control: '#668074', accent: '#104B39', soft: '#E5F2E9',
  orange: '#8A461D', orangeSoft: '#FAEBDD', blue: '#30577A',
  blueSoft: '#E6EEF7', violet: '#624775', violetSoft: '#F0EAF6',
};

const dark: typeof light = {
  background: '#101B17', surface: '#192822', text: '#F1F8F3', muted: '#B7C9BE',
  border: '#365047', control: '#799587', accent: '#78D6A8', soft: '#223D31',
  orange: '#FFC593', orangeSoft: '#493327', blue: '#AFD5FA',
  blueSoft: '#26394D', violet: '#E0BFF6', violetSoft: '#3C3047',
};

export const themeChoices = ['system', 'light', 'dark'] as const;
type Preference = (typeof themeChoices)[number];

const ThemeContext = createContext<{
  colors: typeof light;
  preference: Preference;
  setPreference: (preference: Preference) => void;
  isDark: boolean;
}>({ colors: light, preference: 'system', setPreference: () => {}, isDark: false });

export function ThemeProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState<Preference>('system');
  const [mounted, setMounted] = useState(false);
  const system = useColorScheme();
  useEffect(() => setMounted(true), []);
  const isDark = preference === 'dark' || (preference === 'system' && mounted && system === 'dark');

  return (
    <ThemeContext.Provider value={{ colors: isDark ? dark : light, preference, setPreference, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
