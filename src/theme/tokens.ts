import { Platform } from 'react-native';

export const brand = {
  forest: '#092B23',
  champagne: '#D6C49A',
  ivory: '#F7F5EF',
  sage: '#E0EACD',
  night: '#0B1915',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, section: 40 } as const;
export const radius = { control: 9, icon: 10, card: 13, hero: 17, pill: 999 } as const;

const editorial = Platform.select({
  web: 'Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

export const type = {
  display: { fontFamily: editorial, fontSize: 60, fontWeight: '400', letterSpacing: -3.2 },
  title: { fontFamily: editorial, fontSize: 40, fontWeight: '400', letterSpacing: -1.6 },
  section: { fontFamily: editorial, fontSize: 27, fontWeight: '400', letterSpacing: -0.7 },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: -0.15 },
  body: { fontSize: 15, lineHeight: 23 },
  small: { fontSize: 13, lineHeight: 19 },
  caption: { fontSize: 10, fontWeight: '700', letterSpacing: 1.45 },
} as const;

export const forest = {
  base: brand.forest,
  text: brand.ivory,
  muted: '#C0D0C4',
  mint: brand.sage,
  border: '#365347',
  hover: '#25483B',
} as const;
