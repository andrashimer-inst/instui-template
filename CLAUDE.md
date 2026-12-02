# InstUI designs: base template

Designer-owned repo for building screens from the InstUI component library and
previewing them on localhost. The owner is a designer, not a developer. Explain
steps in plain language and run commands for them where possible.

## Start every design from this base

- Left nav: `src/GlobalNav.tsx`, matching the Figma Global Nav (institution "Instructure", user
  "User Name", collapsible, Canvas label at the bottom). Don't swap in other nav components.
- Page shell: `src/DesktopWrapper.tsx`. Every full-page design goes inside it. It follows the
  Figma "Wrapper Guide": Global Nav (always), header with page title (always), content area
  (always), optional trailing area, and a user-opened utility panel (one at a time). Light and Dark
  use the Figma wrapper (`src/ModernWrapper.tsx`); Legacy is the Canvas shell as it is today
  (`src/LegacyWrapper.tsx`), see "Legacy" below.
- Theme switcher (Legacy, Light, Dark) lives in `src/App.tsx`. Keep it on every design so the
  designer can check all three themes.
- Rules from the guide: one wrapper per page, never nest. `fullWidth` for dashboards and
  tables, narrow for forms and reading pages. Modals, trays and drawers don't use the wrapper.

## Build rules

- Use only components from the InstUI package. Import from `@instructure/ui/v11_7` (the default
  `@instructure/ui` entry has no `light` or `dark` themes).
- Keep `@instructure/ui` pinned to `11.7.11`, the latest release (checked 2026-12-02). Never use `11.7.9`:
  it is a failed release with a broken package. 11.7.10 added Card, 11.7.11 added ImageCard, SkeletonLoader
  and the work-in-progress GlobalNav.
- No hard-coded colors, fonts, or spacing. Use component props and theme tokens so all three
  themes work. Keep Text and Heading components separate.
- Use `DateInput`, never `DateInput2`: `DateInput2` has no dark-theme support (its labels turn
  unreadable in Dark). The 11.7 `DateInput` has the same API. Before using any component, check
  that it is not marked deprecated in `docs/instui-site/<Component>.md`.
- InstUI `View` ignores layout styles such as `flex` and `width`. Use plain `div` boxes for layout.
- Figma-only "(beta)" components (Wrapper, ContentTabList, TrailingContentArea, UtilityPanel) don't
  exist in the package. Build them from `SideNavBar`, `Tray`, `Tabs` and so on. The package has a
  `GlobalNav` since 11.7.11, but it is marked work in progress ("the API will change") and it draws a
  different layout from Figma, so this repo keeps its own `src/GlobalNav.tsx` with the Figma look. Its sizes,
  gaps and colors are read from the package's GlobalNav tokens, and its focus behavior follows the GlobalNav
  docs (see "Global nav" below). A version that fills the package GlobalNav was built and tried on 2026-12-02
  and set aside; ask if you want it back.
- SegmentedControl is in Figma but not in the package: use `src/SegmentedControl.tsx` (built from buttons and the theme tokens).
- Use the package `Card` (and `ImageCard`) for cards, with `variant="nested"` inside a base card.
  Don't build cards from `View`. A Card sets its own padding and radius from its width, see `docs/spacing.md`.
  For loading states use `SkeletonLoader`.
- **Source of truth (changed 2026-12-02, second time).** Two sources, each with its own job.
  **Figma decides how a component looks**: which variants, colors and layout, and when to use it
  (`docs/components.md`, `docs/wrapper.md`). **InstUI decides the rest**: spacing and sizes, how the
  component behaves (focus, keyboard, closing, props, accessibility) and any other reference. InstUI means the
  installed package (latest code), the site https://instructure.design/ (`docs/instui-site/`) and the git repo
  https://github.com/instructure/instructure-ui. When both have the component, draw the Figma look and read
  the sizes, gaps, tokens and behavior from InstUI (`docs/spacing.md`, `docs/component-spacing.md`, the
  component's page in `docs/instui-site/`). When Figma doesn't have a component or pattern, InstUI is the
  whole reference. Where the two give different numbers, InstUI wins. Where the package can't draw the Figma
  look, build it from package parts and say what differs (`src/FigmaAlert.tsx`, `src/GlobalNav.tsx`).
  Details and name mappings are in `docs/compare.md`.
- Always prefer the `v2` (new theme) version of a component. Check `docs/compare.md` before using a
  component: it lists what is not in the package (for example Banner, Switch, Slider), what is
  legacy only, which themes each component supports (Legacy, Light, Dark), and Figma-versus-code
  prop names.
- Before picking or configuring a component, check two places. `docs/components.md` summarizes the Figma
  component pages (variants, when to use it and when not, best practices, accessibility): it decides how
  the component looks, and its "Choosing between similar components" list helps with choices. Then read the
  component's page in `docs/instui-site/` and its notes in `docs/compare.md` for sizes, props, behavior
  and accessibility.
- **Wrapper layout, Light and Dark (Figma "Wrapper (beta)" page, full notes in `docs/wrapper.md`).**
  `DesktopWrapper` picks the layout from the theme. Light and Dark: Global Nav, then a container
  (32px padding, centered, 1100px at most or full width), then a header area and a content row, then
  an optional utility panel. Pass these props instead of drawing them yourself: `description`,
  `actions` (primary and secondary buttons), `headerSlot`, `tabs`, `showFilters` (search, order by,
  filter button that opens the Filters panel), `contentTabList` ({ title, items }), `trailingContent`
  (a 300px column; the page supplies its own card), `filterContent`, `fullWidth`. The header icon
  buttons (AI agent, notifications, expand width) and the three panels (AI agent, Notifications,
  Filters; 420px, one at a time, focus moves in and back) are built in. The content area is at least
  360px wide, areas are 24px apart. Legacy ignores these options (except `actions`, `trailingContent`,
  `fullWidth`, `course`, `activeNav`, `breadcrumb`). Light and Dark and Legacy are separate layouts: when
  you work on one, never change the other unless the owner asks (Legacy: `LegacyWrapper.tsx`,
  `LegacyNav.tsx`, `LegacyCourseMenu.tsx`; Light and Dark: `ModernWrapper.tsx`, the rest of `GlobalNav.tsx`).
- **Page look (from the Figma wrapper frames).** The wrapper sets the page background from the theme
  (light grey in Light, near black in Dark, white in Legacy). The global nav and the utility panels are
  floating cards on that background in Light and Dark, and a flush full-height nav in Legacy. The
  ContentTabList is a card too; the trailing area and the content are not cards unless the page makes
  them. All of this comes from theme tokens through `useSurfaceTokens()` in `src/appTheme.ts` (it also
  carries the Global Nav tokens and the spacing tokens). In custom components, use those tokens,
  never hard-coded colors.
- **Header spacing (from Figma).** The header is a 40px-tall row with the breadcrumb centered on the left
  and the three 40px icon buttons on the right, then 8px, then the page title (36px, 45px tall), 4px,
  the description (20px). Below that the rows (custom slot, actions, tabs, filtering) are 24px apart,
  and the content row is 32px under the header. A tight title usually means a row is only as tall as
  its text. Check spacing against the Figma layer sizes (row heights, button sizes), not just the gap
  value. After building, measure the rendered gaps in the browser and compare them with the Figma
  numbers (`docs/wrapper.md` lists them).
- **Tables.** Tables sit directly on the page background with no fill: give `Table` and its parts
  (`Table.Head`, `Table.Body`, `Table.Row`, `Table.ColHeader`, `Table.Cell`) a transparent
  background with `themeOverride={{ background: 'transparent' }}` (see `src/CourseRollover.tsx`).
- **Global nav sub navigation (Figma "Multilevel Navigation Flow").** Clicking a main item with a
  chevron (Courses) opens a 200px panel inside the nav card: a bold title, a separator, then the
  options, and a button at the top right to close it. An option with a chevron opens the next level in
  place (back button "‹ Courses" plus the new title). It is InstUI's `Drilldown`, with a transparent
  background so the options sit on the nav. When the sub nav is closed a 32px strip with an open button
  stays (also when the nav is collapsed). Going to a course marks both "Courses" and the course as
  current (check mark). The nav collapses to 104px (6px margin, icons only, the Inbox badge on the icon,
  the Canvas mark at the bottom) with the "Collapse sidebar" button. Light and Dark use the new (lucide)
  icons; the page you are on is filled, an item with its sub navigation open is tinted. All of it is in
  `src/GlobalNav.tsx`.
  - *Sizes come from InstUI.* Margin, radius, widths (200px main navigation, 200px panel, 32px strip),
    panel padding and gap, and the options (14px text, 8px padding, 12px radius, 4px between them) are the
    theme's `GlobalNav`, `MainNav`, `SubNav` and `SubNavItem` tokens, read through `useSurfaceTokens().nav`.
  - *Behavior comes from InstUI (GlobalNav docs).* Opening a sub navigation moves focus to its first option,
    and a deeper level does the same (the back item is skipped). Back returns focus to the option that opened
    the level, and closing returns it to the rail item. The page loads without moving focus. One sub
    navigation is open at a time. A rail item without a sub navigation closes it. The current page and
    section are marked with `aria-current`.
  - *Where it differs from the package nav, on purpose (Figma wins on the look):* the strip stays on every
    page (the package leaves it only for the current section), the panel title is 24px (the package uses
    20px), the institution is at the top and the Canvas label at the bottom (the package has one logo at the
    top), and unpublished course items show an eye icon (the package has none).
- **Course menu.** A page inside a course passes `course={{ name, items }}` to `DesktopWrapper` (items:
  `label`, `unpublished`, `current`; `src/sampleCourse.ts` has a sample). The wrapper draws the menu, so
  the page must NOT draw its own. Light and Dark: the first level of the Courses sub navigation (eye icon
  on unpublished items, check on the current one, "‹ Courses" back button). Legacy: a column of links
  beside the content, see below.
- **Legacy (Canvas today, three screens: a page, the Courses tray open, a course page).** Built from
  the screenshots of the real flow, in `src/LegacyNav.tsx`, `src/LegacyCourseMenu.tsx` and
  `src/LegacyWrapper.tsx`. The page is flat on white: no cards, no AI or notification panels, no filter
  row (Light and Dark have those).
  - *Global nav.* InstUI's `SideNavBar`, which in the Legacy theme is the Canvas bar: flush, full height,
    84px, dark navy, Canvas logo at the top, then Account (avatar), Admin, Dashboard, Courses,
    Calendar, Inbox, History, Portfolio, Help (badge). The page you are on is a white tab. The bottom
    toggle minimizes it to 54px (icons only, tooltips). Leave `SideNavBar` uncontrolled (a controlled
    `minimized` prop leaves the labels showing in this package version).
  - *Courses tray.* Clicking Courses opens an InstUI `Tray` next to the bar (it covers the page, no
    mask) and slides out from behind the bar's right edge (its mount box is clipped to the area right of the
    bar, see `LegacyNav.tsx`). Title with a close button (focused first), a separator, "All courses", a separator, then
    "Published courses" and "Unpublished courses" with each course as a link plus code and term, and a
    short help text. While it is open, Courses is the white tab. Escape, click outside, the close button
    or Courses again close it. Pass `courseList` (`TrayCourse[]`); `src/sampleCourse.ts` has a sample.
    Choosing a course calls `onOpenCourse(course)`; other nav items call `onNavigate(label)`.
  - *Top bar* (shown on course pages, or when `breadcrumb` has entries): the hamburger shows or hides the
    course menu, then the breadcrumb, then `barActions` at the end (for example a "Preview as student"
    button), with a line under it.
  - *Course menu* (`course` prop): a column of blue links, an eye icon on unpublished items, the current
    item in dark bold text with a bar at its start edge.
  - *Title row:* the page title (`h1`) and the page's `actions` at the end of the row. Pages without a
    course menu draw a line under the row. Then the content, and the side column (`trailingContent`,
    plain content, 248px, no card) beside it. A footer with the Instructure mark, the name as text (the
    package has no wordmark) and policy links closes the page.
  - `fullWidth` false centers a column of 1100px at most (plus the side column); true fills the page.
- **Alerts.** Use `src/FigmaAlert.tsx`, not the package `Alert`, in Light and Dark. The package Alert puts
  the new colors in the old layout (icon box with a divider). FigmaAlert draws the Figma design (solid
  floating, tinted inline) and falls back to the package Alert in Legacy, which is already the Figma legacy
  design. Its behavior follows the InstUI Alert docs: it closes itself with a fade (`transition="none"` for
  none) and then calls `onDismiss`, closes on Escape when `dismissible`, closes after `timeout`, can be closed
  from outside with `open={false}`, and takes a `margin` token. Gaps inside it are the spacing tokens. It has
  no live region: use the package `Alert` with `liveRegion` where a screen reader must announce a message.
- A design branch must keep the theme context: `App.tsx` wraps the page in
  `AppThemeContext.Provider value={themeKey}` next to `InstUISettingsProvider`.
- Cards, choice cards, card and table views, pills, filters, bulk bars and heading sizes: follow `docs/course-rollover-patterns.md`
  (patterns from the Course Rollover project, all built from theme tokens).
- Spacing between components: follow `docs/spacing.md` (tokens such as `gap.sections`,
  `gap.buttons`, `gap.cards.md`, `padding.card.lg`). Don't invent spacing values. Every token has the
  same value in all themes except `gap.buttons` (12px in Light and Dark, 8px in Legacy), so use the
  token, not a typed pixel value. What a component already has inside it (heading sizes, tab and
  button heights, input and table padding, modal padding) is in `docs/component-spacing.md`.
- For props, examples and details of any component or guide, read the matching file in
  `docs/instui-site/` (a local copy of https://instructure.design/; `index.md` lists everything).
  That site covers InstUI 11.7.11, the same version as this repo. To refresh the copy, download
  https://instructure.design/markdowns/documentation.zip into a new folder and replace the files.
- Mock content is realistic and synthetic, never lorem ipsum.

## Figma

- File: InstUI Component Library, key `5WFqF3HVlNdfcJooCaiFoh`. All shared page links are in
  `docs/figma-links.md`. When the owner says the library changed, re-read those pages and update
  `docs/components.md`.
- Read-only. Never edit the file, and never set up Code Connect (it would change the shared library).
- The connector can't list pages and fails on pages that are too large. Ask for a link to one
  component page or one frame at a time (right-click, Copy link to selection).
- Call `get_design_context` with `disableCodeConnect: true`.

## Data

- Use synthetic data only (made-up names, courses, grades). Real student or employee data
  falls under FERPA and PII rules. Flag it and get Security or Privacy review before it goes
  anywhere shared.

## Run it

- Node lives in `~/.local/node` (linked into `~/.local/bin`). Add that folder to PATH if
  `node` is not found.
- Preview: `npm run dev`, then open http://localhost:5173
- Check a build: `npm run build`
- Commit and push only when the owner asks. Git author is set for this repo only.

## Branches: template and designs

- `main` is the clean template. Never put a design on `main`.
- Each design lives on its own branch cut from `main`, named for the design (for example
  `course-rollover`). A design adds its own page file (for example `src/CourseRollover.tsx`) and
  points `src/App.tsx` at it. Keep `DesktopWrapper`, `GlobalNav` and the theme switcher as they are.
- Start a new design: `git checkout main && git pull && git checkout -b <design-name>`.
- Improvements to the template itself (wrapper, nav, switcher, docs) go on `main`, then get merged
  into the design branches that need them.
