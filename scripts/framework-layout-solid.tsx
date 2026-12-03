/** @jsxImportSource solid-js */
import { createSignal } from 'solid-js';
import { AppShell, Breadcrumbs, Disclosure, Grid, Navigation, PageHeader, PageLayout, SplitPane } from '../solid/ui-layout.js';
import type { NavigationItem } from '../solid/ui-layout.js';

const items = [{label: 'Review', href: '/review', current: 'page'}] as const satisfies readonly NavigationItem[];
export function Layout() {
  const [width, setWidth] = createSignal(50);
  return (
    <AppShell theme="slate" mode="auto" density="comfortable" lang="en" dir="ltr"
      rail={<Navigation label="Workspace" items={items} />}>
      <PageLayout as="section" label="Review">
        <PageHeader title="Review" actions={<button>Share</button>} />
        <Breadcrumbs items={[{label: 'Review', current: true}]} />
        <SplitPane secondary={<Disclosure summary="More">Details</Disclosure>}
          resize={{label: 'Primary pane width', value: width(), onChange: setWidth}}>
          <Grid columns={1}>Panels</Grid>
        </SplitPane>
      </PageLayout>
    </AppShell>
  );
}

// @ts-expect-error Navigation links require a destination.
<Navigation label="Workspace" items={[{label: 'Review'}]} />;
// @ts-expect-error The header requires a native numeric heading level.
<PageHeader title="Review" headingLevel="2" />;
// @ts-expect-error Direction is explicitly left-to-right or right-to-left.
<AppShell dir="auto" />;
