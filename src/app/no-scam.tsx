import { FeatureScreen } from '@/features/FeatureScreen';
import { featureByName } from '@/navigation/destinations';

export default function NoScamRoute() {
  return <FeatureScreen feature={featureByName.noScam} />;
}
