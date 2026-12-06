import { Text } from 'react-native';
import { type CoverageModule } from '@/services/api';
import { useServiceStatus } from '@/services/serviceStatus';
import { type } from '@/theme/tokens';
import { useTheme } from '@/theme/theme';

const messages = {
  loading: 'Checking service availability…',
  offline: 'You’re offline. Service availability couldn’t be checked.',
  error: 'Unable to reach the LowCost service.',
  unavailable: 'Service status is unavailable in this build.',
} as const;

export function ServiceStatus({ module }: { module?: CoverageModule }) {
  const status = useServiceStatus();
  const { colors } = useTheme();
  let message: string;

  if (status.state !== 'connected') {
    message = messages[status.state];
  } else if (!module) {
    message = status.coverage.some(tool => tool.enabled)
      ? 'Connected to the LowCost API.'
      : 'Connected to the LowCost API. Live data is unavailable.';
  } else {
    const coverage = status.coverage.find(tool => tool.module === module);
    message = coverage?.enabled && coverage.data_status !== 'unavailable'
      ? 'Coverage information is available.'
      : 'Coverage confirmed: live data is unavailable.';
  }
  return <Text accessibilityLiveRegion="polite" role="status" style={[type.small, { color: colors.muted }]}>{message}</Text>;
}
