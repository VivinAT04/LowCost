import { createContext, useContext, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { Appearance } from 'react-native';
import { brand } from '@/theme/tokens';

const light = {
  background: brand.ivory, surface: '#FFFEF9', raised: '#FCFAF3', inset: '#EFEEE5',
  text: brand.forest, muted: '#486056', border: '#DDDCD0', control: '#6B7866',
  accent: '#1C5744', soft: brand.sage, gold: '#745A2D', goldSoft: '#EEE6D2',
  cardShadow: '0px 1px 2px rgba(27,35,22,0.055), 0px 5px 16px rgba(27,35,22,0.035)',
  navShadow: '0px -4px 20px rgba(32,35,25,0.065)',
  orange: '#803F34', orangeSoft: '#F1DDD5', blue: '#315569', blueSoft: '#E0E9ED',
  violet: '#644D78', violetSoft: '#EBE4F1',
};

type Palette = Record<keyof typeof light, string>;

const dark: Palette = {
  background: brand.night, surface: '#14251E', raised: '#1A2D23', inset: '#102019',
  text: brand.ivory, muted: '#B9CBC0', border: '#34473B', control: '#859788',
  accent: '#C6E2CC', soft: '#233D2F', gold: brand.champagne, goldSoft: '#3C3628',
  cardShadow: '0px 1px 2px rgba(0,0,0,0.18), 0px 5px 15px rgba(0,0,0,0.16)',
  navShadow: '0px -4px 18px rgba(0,0,0,0.28)',
  orange: '#F3C1AF', orangeSoft: '#49342D', blue: '#C0DAEB', blueSoft: '#293D47',
  violet: '#E2CFF2', violetSoft: '#382D45',
};

export const themeChoices = ['system', 'light', 'dark'] as const;
type Preference = (typeof themeChoices)[number];

const ThemeContext = createContext<{
  colors: Palette;
  preference: Preference;
  setPreference: (preference: Preference) => void;
  isDark: boolean;
}>({ colors: light, preference: 'system', setPreference: () => {}, isDark: false });

function subscribeToAppearance(onChange: () => void) {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
}

function readAppearance() {
  return Appearance.getColorScheme() === 'dark';
}

const readServerAppearance = () => false;

export function ThemeProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState<Preference>('system');
  const systemDark = useSyncExternalStore(subscribeToAppearance, readAppearance, readServerAppearance);
  const isDark = preference === 'dark' || (preference === 'system' && systemDark);

  return (
    <ThemeContext.Provider value={{ colors: isDark ? dark : light, preference, setPreference, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
