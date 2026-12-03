import { AppShell, Breadcrumbs, Disclosure, Grid, Navigation, PageHeader, PageLayout, SplitPane } from '../react/ui-layout.js';
import type { NavigationGroup, SplitPaneResize } from '../react/ui-layout.js';

const groups = [{label: 'Work', items: [{label: 'Review', href: '/review', current: 'page'}]}] as const satisfies readonly NavigationGroup[];
const resize = {label: 'Primary pane width', value: 42, onChange: (_value: number) => {}} satisfies SplitPaneResize;
<AppShell theme="sand" mode="dark" density="compact" lang="ar" dir="rtl"
  rail={<Navigation label="Workspace" groups={groups} variant="rail" />}>
  <PageLayout>
    <PageHeader title="Review" headingLevel={2} actions={<button>Share</button>} />
    <Breadcrumbs items={[{label: 'Review', current: true}]} />
    <SplitPane secondary={<Disclosure summary="More">Details</Disclosure>} resize={resize}>
      <Grid columns={3}>Panels</Grid>
    </SplitPane>
  </PageLayout>
</AppShell>;

// @ts-expect-error Navigation accepts either groups or a flat list.
<Navigation label="Workspace" groups={groups} items={groups[0].items} />;
// @ts-expect-error Resize emits a number.
<SplitPane resize={{label: 'Resize', value: 50, onChange: (_value: string) => {}}} />;
// @ts-expect-error Theme names come from the shared vocabulary.
<AppShell theme="default" />;
