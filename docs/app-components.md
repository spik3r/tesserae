# App components

Import the interactive building blocks from `tesserae/react/ui` or
`tesserae/solid/ui`. Load `tesserae/framework.css`. `AppShell` applies
the theme scope. For individual controls, place a `.ts-scope` class on
their host.

| Pattern | Building blocks |
| --- | --- |
| App rail and workspace | `AppShell`, `PageLayout`, `PageHeader`, `PageFooter`, `Navigation`, `Breadcrumbs`, `SplitPane` |
| Composition and disclosure | `Stack`, `Cluster`, `Grid`, `Toolbar`, `Separator`, `Disclosure`, `Panel` |
| Actions and selection | `Button`, `LinkButton`, `ActionMenu`, `Select`, `Tabs`, `SegmentedControl` |
| Overlays | `Dialog`, `Drawer`, `Popover`, `Tooltip` |
| Forms | `Field`, `Input`, `Textarea`, `Checkbox`, `Switch`, `CheckboxGroup`, `RadioGroup` |
| Data and state | `DataTable`, `Badge`, `EmptyState`, `ViewState` |
| Chart and editor workspaces | `ChartFrame` with a textual or tabular alternative, and `EditorFrame` with action and diagnostics slots |

Use the native input type for searches, dates, numbers, range sliders,
file pickers, and colour controls. Use a native `form` for submission.
`Input` and `Textarea` accept native props and associate their visible label,
help, and error text using the supplied ID. For a custom control, `Field`
provides the surrounding label and messages, and `fieldAttributes` supplies
the matching ID and ARIA attributes. Use unique IDs in each document. Give
each choice group its own form name. Choice values identify options within
a group or select.

`ActionMenu` runs commands, `Select` changes a field value, and `Popover`
can hold interactive content such as a filter form. `Dialog` and `Drawer`
use native modal dialogs. Keep their open state in the host. Contents passed
as slots should use accessible native elements, including a name for any
icon-only button.

The host supplies theme choices, routes, data loading, permissions, domain
actions, and any plot or editing engine. Compose timeline or replay controls
from a toolbar, buttons, a native range input and a speed select. Build
workspace panels from split panes and disclosures. Supply chart data
alternatives through `ChartFrame` and editor announcements through
`EditorFrame`. [Menu button keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) ·
[Tabs keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

The existing `tesserae/react` and `tesserae/solid` report entries continue
to accept the deterministic presentation model. The app entries take
caller-supplied content, callbacks and state.
