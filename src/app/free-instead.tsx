import { FeatureScreen } from '@/features/FeatureScreen';
import { featureByName } from '@/navigation/destinations';

export default function FreeInsteadRoute() {
  return <FeatureScreen feature={featureByName.freeInstead} />;
}
