import { FeatureScreen } from '@/features/FeatureScreen';
import { featureByName } from '@/navigation/destinations';

export default function ParkFreeRoute() {
  return <FeatureScreen feature={featureByName.parkFree} />;
}
