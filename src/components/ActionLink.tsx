import { Link, type Href } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { StyleSheet, Text } from 'react-native';
import { LinkSurface } from '@/components/LinkSurface';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

export function ActionLink({ href, label, prominent = false }: { href: Href; label: string; prominent?: boolean }) {
  const { colors } = useTheme();
  const color = prominent ? colors.surface : colors.accent;

  return (
    <Link href={href} asChild>
      <LinkSurface accessibilityLabel={label} kind={prominent ? 'primary' : 'action'} style={styles.action}>
        <Text style={[type.label, { color }]}>{label}</Text>
        <ArrowRight size={17} color={color} />
      </LinkSurface>
    </Link>
  );
}

const styles = StyleSheet.create({
  action: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
    gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.control },
});
