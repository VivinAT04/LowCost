import { Notice, Page, PageHeading } from '@/components/Page';

export default function SavedRoute() {
  return (
    <Page>
      <PageHeading title="Saved" description="A place for your favourite products, parking spots and free alternatives." />
      <Notice title="Nothing saved yet">
        Favourites will appear here once saving is available.
      </Notice>
    </Page>
  );
}
