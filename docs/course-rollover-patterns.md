# Patterns from the Course Rollover project

What we learned building the Course Rollover "Import Content" copy wizard on InstUI 11.7.8. Read this before
building a wizard, a review list, or any screen with choices, cards and findings. Everything here uses the theme
tokens from `useSurfaceTokens()` (`src/appTheme.ts`), so it works in Legacy, Light and Dark. The data in the
project is synthetic.

Source project: `andrashimer-inst/course-rollover-eap` (branch `feature-cut`). File names below are from there.

Note (2026-12-02): the project was built on 11.7.8, where the package had no Card, so its cards are plain `div` boxes
styled from theme tokens. Since 11.7.10 the package has `Card` (base and nested) and `ImageCard`. For a new screen, start from
`Card` and use the tokens below only for what Card can't do (a 32px large-title padding, choice cards with a chosen state, grey rows).
The exact Card sizes are in `docs/spacing.md`.

## 1. Spacing we used

All values are the theme space tokens (`t.space.*`), never fixed numbers. Pixel values are for reference.

| Where | Token | Size |
|---|---|---|
| Inside a row, between a small icon and its label | `xs` / `sm` | 4 / 8px |
| Between cards in a list, between choice cards | `md` | 12px |
| Padding of a white card or a grey row inside it | `lg` for the card, `md` for the row | 16 / 12px |
| Between sections on a page (Light, Dark) | `xl` | 24px |
| Between sections on a page (Legacy, no cards) | `xxl` + `lg` | 48px |
| Title to description in a card | `sm` (page cards) or `xs` (small cards) | 8 / 4px |
| Page background to a white card | the card has `shadowResting` | |

### Tabs, filters and the card (Light and Dark only, from the Figma ContentTabList)

Vertical spacing for a page with tabs, a row of filters and a card below:

| From | To | Space |
|---|---|---|
| Tab list | Filter row | 24px (`t.space.xl`, or `padding=\"general.spaceXl 0 0 0\"` on `Tabs.Panel`) |
| Filter row | Card | 32px (`t.space.xxl`) |
| Card inner padding (large-title cards) | | 32px (`t.space.xxl`) |

Legacy keeps its own spacing (12px under the tabs, 16px between the filters and the content). Check `useAppThemeKey() === 'legacy'` and
only use the larger values in Light and Dark. The filters and their buttons stay above the card, outside it. The title, the bulk actions
and the item cards sit inside the card.

Rules we followed:
- A card inside a card is fine, but the inner card gets an outline and no shadow. Only the outer card has the shadow.
- When a row holds a form field (about 40px tall) and text, give the text line a `minHeight` of `2.5rem` and center it, so the
  checkbox, the title and the field share one line. Align the top of the row, not the center, when the rows have different heights.
- Reserve no empty space for things that appear later (like a check mark). Put the mark before the field so the
  field's right edge stays flush with the card.

## 2. Cards

InstUI has no Card component in the package (`docs/compare.md`). We build cards from a `div` and tokens.

- **Page card (white, shadow):** `background: t.containerColor`, `borderRadius: t.radiusCardMd` (16px),
  `boxShadow: t.shadowResting`, `padding: t.space.lg`. In Legacy there is no card: leave the background, radius and shadow off.
- **Outlined card (inside a card, or when the owner says no shadow):** same as above with
  `border: ${t.borderWidth} solid ${t.borderColor}` and no `boxShadow`.
- **Grey row inside a card (items of a module, items of a type):** `borderRadius: t.radiusCardSm` (12px), `padding: t.space.md`,
  background `color-mix(in srgb, ${t.textColor} 5%, ${t.containerColor})`. The mix keeps it a light grey in all three themes.
- **Chosen card (a radio card that is picked):** background `color-mix(in srgb, ${t.linkColor} 8%, ${t.containerColor})` and a
  `0.125rem` border in `t.linkColor`. Not chosen: `t.containerColor` and a 1px `t.borderColor`. The whole card is clickable
  and has a small `RadioInput` (size small) with a `ScreenReaderContent` label.
- **Selected table row:** `color-mix(in srgb, ${t.linkColor} 12%, transparent)` and an inset bar at the start edge
  (`box-shadow: inset 0.25rem 0 0 ${t.linkColor}`).
- **Module card with a header:** the title (a `Heading`, see section 4), a small secondary line under it, and a chevron at the end.
  The whole header is one `button` with `aria-expanded`.

### Choice cards (replace a plain radio group)

`src/ChoiceCards.tsx`. A `role="radiogroup"` with one card per choice: radio, bold title, secondary text, and an optional
`extra` block that shows inside the card while it is chosen (a warning, a date field, a segmented control). Use it when a choice has
content that belongs to it. Keep the legend as screen reader text when a card title already names the question.
Do not use InstUI `RadioInputGroup` for this, it only takes radio buttons.

### Table rows as cards

When a table has to read as cards but keep its column headers (the dates step), keep the InstUI `Table` and style it:
`border-collapse: separate; border-spacing: 0 <space.md>`, a top and bottom border on every `td`, a start border and rounded corners on
the first `td`, an end border and rounded corners on the last. Use `!important` on the background and the `tr` border, because the
InstUI Table sets them. Keep `Table` and its parts transparent (`themeOverride={{ background: 'transparent' }}`).

## 3. Switching a list between two looks

The review step has a table view and a card view of the same data, switched by one icon button in the filter row.
- The button is an `IconButton` with a `Tooltip` and a screen reader label that names the view you get ("Show the items as cards").
- Use the lucide InstUI icons: `LayoutListInstUIIcon` (go to cards) and `TableInstUIIcon` (go to table).
- One piece of state drives every tab and the preview window. A switch that only changes one tab confuses people.
- Move the logic that both views share (the finding pills, the action select) into small functions, so the two views never drift apart.

## 4. Text and headings

- `Text` size `large` is 28px in this theme. That is too big for a card title. Use `Heading` instead:
  `level="h3"` is 20px bold, `level="h4"` is 16px bold. Pass `as="h3"` or `as="span"` to keep the page outline right.
- `Text variant="descriptionPage"` is 20px but it ignores `weight="bold"`.
- Keep `Text` and `Heading` separate, as the base rules say.
- Secondary text is `color="secondary"`. We use it for descriptions under findings, kind labels ("Page"), and helper lines.
- Numbers that should stand out in a small card: a level 3 `Heading` (20px), next to 16px labels. Do not go to the size of the page number.

## 5. Pills (status labels)

`src/StatusPill.tsx` draws the Figma pill from the theme tokens. Colors we used, by meaning:

| Meaning | Color |
|---|---|
| Finding that needs a fix (broken link, needs relinking) | `warning` (orange) |
| Accessibility finding | `ai` (violet, the AI purple) |
| Unused last term (informational) | `neutral` (grey) |
| Nothing found, fixed, completed | `success` |
| Where an item comes from ("This copy") | `info` (blue); "Earlier copy" and "In course" are `neutral` |
| Failed import | `error` (red) |

- We tried a softer red for Dark and reverted it: use only what the InstUI pill tokens give. Orange and violet read better next to each other than red.
- A pill is `inline-flex`. Inside a flex column it stretches to the full width. Wrap it in a `div`.
- Keep the label to one or two words.

## 6. Buttons, filters and forms

- **Buttons:** the buttons in a bulk bar (Reset choices, Clear selection) and the expand and collapse buttons are `size="small"` and `color="secondary"`.
  A button that shows or hides a list says what it does and changes its icon and label ("See what needs fixing" and "Hide what needs fixing"). There is no
  tertiary or split button in the package.
- **Icon buttons:** always a `screenReaderLabel`. An info icon uses `IconButton` (`withBackground={false}`, `withBorder={false}`, small) inside a `Tooltip`.
- **Filters:** `SimpleSelect` with a visible `renderLabel` above the field (`<Text weight="bold">`), not a label beside it. Because the labels sit above, two filters line up on one row. Show counts in the options ("Has findings (11)").
- **Select with a separator:** add a top border on the first option of a second group with a style tag that targets its id.
- **Bulk actions:** one white card above the list with "Select all" on the left. While nothing is ticked it says what to do ("For bulk actions,
  select one or more items."). Once something is ticked, "11 selected" stays at the start, and the action select and the buttons sit together at the end.
- **Checkboxes:** `indeterminate` for a parent with some children ticked. Put a short description under a checkbox as secondary text, indented to the label.
- **Dates:** `DateInput`, never `DateInput2`. The read-only end date is a `TextInput` with `interaction="readonly"`. Hints go in `messages` with `type: 'hint'`.

## 7. Lists and pages

- **Paging:** 5 items a page with InstUI `Pagination` (`variant="compact"`) for course lists. Real pages, not repeated placeholder rows. A search or filter resets to page 1.
- **Collapse:** each module or group card collapses with a chevron on its own header. We removed "Collapse all" in the card view.
- **Tabs:** `Tabs` with the counts in the titles ("Modules (11)"). A note that belongs to a tab goes right under the tabs, as secondary text.
- **Empty states:** a short sentence in secondary text, or the InstUI `Billboard` for a page-level empty state.
- **Alerts:** `FigmaAlert`, inline, inside the card or choice card it belongs to. A warning that applies to both choices stays visible for both.

## 8. Color and dark mode

- No hard-coded colors anywhere. Use `t.textColor`, `t.containerColor`, `t.linkColor`, `t.borderColor`, `t.successTextColor`, `t.warningTextColor`, `t.onColor`.
- To tint, mix two tokens with `color-mix(in srgb, ...)`. It follows all three themes.
- Check Dark every time you add a colored surface. The solid red pill and white-on-color text were the two places we had to look.

## 9. Things that bit us

- InstUI `View` ignores `flex` and `width`. Use a plain `div` for layout.
- A controlled `SideNavBar` leaves labels showing in Legacy. Leave it uncontrolled.
- macOS `sed -i` needs an empty string argument. Edit with a small Python script when you replace blocks of JSX.
- `tsc` fails the build on unused imports and variables (TS6133). Remove them when you remove UI.
- GitHub Pages sometimes fails with "No artifacts named github-pages" or a server error. Re-run the workflow later, the code is fine.
- Keep a separate preview repo for coworkers when the customer site must not change.

## 10. Wording we settled on

Plain language, "you", contractions, no em dashes. Use "working day", not "teaching day". Say "findings", not "problems". Use "steps" for the
numbered parts of a flow. Say how many students used an item ("Only 2 students opened or used this last term" or "No student opened or used this last term").
