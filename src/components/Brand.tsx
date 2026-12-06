import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import geometry from '../../assets/brand/geometry.json';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function Monogram({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false} aria-hidden>
      <Path d={geometry.mark} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

export function Brand({ inverse = false }: { inverse?: boolean }) {
  const { colors } = useTheme();

  return (
    <View accessible accessibilityRole="image" accessibilityLabel="LowCost" style={styles.brand}>
      <View style={styles.seal}>
        <Monogram size={29} color={brand.champagne} />
      </View>
      <Svg width={111} height={25} viewBox="0 0 180 38" accessible={false} aria-hidden>
        <Path d={geometry.wordmark} fill={inverse ? brand.ivory : colors.text} fillRule="evenodd" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  seal: { width: 37, height: 37, borderRadius: 8, backgroundColor: brand.forest, borderWidth: 1,
    borderColor: '#47614D', alignItems: 'center', justifyContent: 'center' },
});
