import { FeatureGrid } from '@/components/FeatureGrid';
import { Page, PageHeading } from '@/components/Page';

export default function ExploreRoute() {
  return (
    <Page>
      <PageHeading title="Explore" description="Choose a tool for what you need today." />
      <FeatureGrid />
    </Page>
  );
}
