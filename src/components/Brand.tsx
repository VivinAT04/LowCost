import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/theme';

export function Brand() {
  const { colors } = useTheme();

  return (
    <View style={styles.brand}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.mark}>
        <View style={styles.stroke} />
        <ArrowUpRight color="#FFFFFF" size={15} style={styles.arrow} />
      </View>
      <Text style={[styles.wordmark, { color: colors.text }]}>
        lowcost<Text style={{ color: colors.accent }}>.</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#104B39' },
  stroke: {
    position: 'absolute', left: 10, top: 10, width: 14, height: 16, borderBottomWidth: 2,
    borderLeftWidth: 2, borderColor: '#FFFFFF', borderBottomLeftRadius: 2,
  },
  arrow: { position: 'absolute', right: 6, top: 6 },
  wordmark: { fontSize: 25, fontWeight: '800', letterSpacing: -1 },
});
