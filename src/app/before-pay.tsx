import { FeatureScreen } from '@/features/FeatureScreen';
import { featureByName } from '@/navigation/destinations';

export default function BeforePayRoute() {
  return <FeatureScreen feature={featureByName.beforePay} />;
}
