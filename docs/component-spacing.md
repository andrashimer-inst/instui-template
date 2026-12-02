# Spacing inside components: titles, tabs, buttons, forms and more

What the InstUI components themselves put around and inside their content, checked on 2026-12-02 against InstUI 11.7.11.
`docs/spacing.md` covers the gaps you set *between* components (tokens such as `gap.cards.md`). This page covers what a
component already has, so you don't add a second gap on top of it. Pixel values are for reference: in code, use the token.

**How it was checked.** The numbers come from the component token sets of the four themes (`canvas` = Legacy,
`canvasHighContrast`, `light`, `dark`). The ones marked *measured* were also read from components rendered in the browser, in Light and Legacy.
Dark was compared through its tokens only, not in the browser.

**Light and Dark are identical.** Every size, padding and gap below is the same in Light and Dark; only colors differ. Legacy differs
in three ways: some font sizes are larger, form controls and buttons are a bit smaller, and corners are squarer (4px instead of 8 to 16px).
Where Legacy has another value, it is shown in the last column.

## Titles (Heading)

A Heading has no margin of its own (*measured*: 0 at every level). Add space with the `margin` prop and a token, or put the gap on
the parent. The line height is 125% for every heading.

| Heading | Size (Light, Dark) | Line box | Legacy size |
| --- | --- | --- | --- |
| `level="h1"` (page title) | 36 | 45 | 38 |
| `level="h2"` (section title) | 28 | 35 | 28 |
| `level="h3"` | 20 | 25 | 22 |
| `level="h4"` | 16 | 20 | 16 |
| `level="h5"` | 14 | 17.5 | 14 |
| `level="h6"` | 12 | 15 | 12 |
| `variant="titleModule"` (module title) | 24 | 30 | 24 |
| `variant="titleCardLarge"` | 24 | 30 | 24 |
| `variant="titleCardRegular"` | 20 | 25 | 20 |
| `variant="titleCardMini"` | 16 | 20 | 16 |
| `variant="label"` | 16 | 20 | 16 |

- Size follows the `level`. The 24px module and large card titles only exist as a `variant`, which the package marks as deprecated, so use
  them only when the design needs 24px, and pass `level` too so the heading structure stays right.
- Icon next to a heading: 2, 4 or 8px (`gapIconSm`, `Md`, `Lg`).
- Page description under a title is `Text` with the description size: 20px in Light and Dark (22 in Legacy), line height 150%.
  The wrapper already adds the title-to-description gap, so don't add one.

## Text

| Size | Light, Dark | Legacy |
| --- | --- | --- |
| `x-small` | 12 | 12 |
| `small` | 14 | 14 |
| `medium` (default) | 16 | 16 |
| `large` | **28** | 22 |
| `x-large` | **36** | 28 |
| `xx-large` | 38 | 38 |

Body line height is 150%. `Text` is inline and has no margin of its own. A paragraph (`as="p"`) measured 16px above and below, which is the browser default. `size="large"` is as big as an h2 in Light and Dark, so for a card title use
`Heading level="h3"` (20) or `h4` (16), not large Text.

## Tabs

| Part | Primary (default) | Secondary |
| --- | --- | --- |
| Tab height (*measured*) | 48 | 46 |
| Tab padding (*measured*) | 16 top and bottom, 20 sides | 12 top and bottom, 16 sides |
| Space between tabs | 0 (tabs touch) | 3 |
| Tab list height | 48 | 45 |
| Space under the tab list | 12 (the panel padding) | 12 |

- `Tabs.Panel` pads its content 12px on every side by default (*measured*), and the content starts 1px under the tab line. Set the
  padding yourself when the design needs another gap: `padding="general.spaceXl 0 0 0"` gives the 24px between tabs and filters
  that this repo uses in Light and Dark.
- Tab text is 16px.
- Scroll overlay at the ends of a scrolling tab list: 80px (primary) or 48px (secondary).

## Buttons

| Size | Height (Light, Dark) | Side padding | Height (Legacy) | Side padding (Legacy) |
| --- | --- | --- | --- | --- |
| `small` | 32 | 12 | 28 | 8 |
| `medium` | 40 | 16 | 38 | 12 |
| `large` | 48 | 20 | 48 | 16 |

- Heights were *measured* in the browser for small, medium and large. The condensed sizes (`condensedSmall`, `condensedMedium`) are 24 and 20px tall by token. Icon to label gap inside a button: 4, 8 or 12px (small, medium, large).
- Gap between buttons: `gap.buttons`, 12 in Light and Dark and 8 in Legacy. Button groups don't add their own.
- Corner radius 12 (Legacy 4).

## Form fields

| Part | Light, Dark | Legacy |
| --- | --- | --- |
| Input height `small`, `medium`, `large` | 32, 40, 48 | 28, 38, 48 |
| Input side padding | 12 (small: 8) | 12 |
| Label to input, input to message | 8 | 12 |
| Space between two fields | `gap.inputs.vertical`, 16 | 16 |
| Textarea padding | 12 | 12 |
| Textarea label to field | 8 | 12 |
| Checkbox and radio control size | 24 | 16, 20, 28 (small, medium, large) |
| Gap between control and its label | 8 | 8 |

- Input heights include the 1px border. The control inside is 2px shorter (*measured*: 38px inside a 40px input in Light).
- Checkbox and radio rows are 24px tall in Light and Dark, 20px in Legacy at the medium size (*measured*).
- A hint or message sits 8px under the input in Light and Dark and 12px in Legacy (*measured*).
- A field in a row with other controls: give the row `align-items: flex-end` so the inputs, not the labels, line up.

## Tables

| Part | Value |
| --- | --- |
| Cell and column header padding | 12 sides, 8 top and bottom (same in all themes) |
| Row height with one line of text (*measured*) | 37 |

Tables sit on the page background with no fill (see CLAUDE.md). For card-style rows, build them as in `docs/course-rollover-patterns.md`.

## Modal and Tray

| Part | Value |
| --- | --- |
| Modal header, body and footer padding (*measured*) | 24 on every side (compact: 12) |
| Modal widths | small 480, medium 768, large 992, auto min 256 |
| Modal full screen margin | 40 |
| Tray padding | 24 |
| Tray widths | x-small 256, small 320, medium 480, large 768, x-large 992 |
| Corner radius, Modal | 16 (Legacy 4) |

Don't wrap content in your own padded box inside a Modal body: it already has 24px. Put `gap.buttons` between the footer buttons yourself.

## Menus, options and popovers

| Part | Value |
| --- | --- |
| Menu item padding | 12 sides, 8 top and bottom |
| Options item padding | 12 on every side |
| Group label (nested) padding | 12 sides, 8 top and bottom |
| Menu width | 128 to 256 |
| Tooltip padding | 12 |
| Drilldown label info padding | 12 |

## Labels, status and feedback

| Component | Height | Padding and gaps | Legacy |
| --- | --- | --- | --- |
| Pill | 20, 24, 28, 32 (x-small to large) | 8 sides (12 for medium and large), icon to label 4 | icon gap 8 |
| Tag | 24, 28, 32 (small to large) | 8 sides, icon margin 8, max width 160 | 21, 28, 38 |
| Badge | n/a | 4 padding, count offset 8, dot offset 2 | same |
| Alert | content | 12 on every side of the content, icon block 16 top and bottom and 12 on the start side, close button 8 from the corner | content side padding 24, 2px border |
| Progress bar | 8, 16, 24, 32 (x-small to large) | value text padding 8 | small 18, large 36 |

A Pill and a Tag get their height from the size, so don't add vertical padding around them.

## Lists, links, breadcrumbs and more

| Component | Value |
| --- | --- |
| List item spacing (`itemSpacing`) | xxx-small 2, xx-small 6, x-small 8, small 12, medium 24, large 36, x-large 48, xx-large 60 (default: none; *measured*: 0) |
| Inline list item spacing | same scale, delimiters (pipe, slash, arrow) 8 |
| Ordered list number margin | 8, list indent 36 |
| Breadcrumb gap between crumb and chevron | 2, 4 or 8 (small, medium, large) |
| Link icon gap | 2 or 4 |
| Metric | label to value 8, side padding 8 |
| Byline | figure margin 12, title to description 8 |
| Billboard | padding 12 (small), 24 (medium, large) |
| Toggle details | summary to content 8 (*measured*); icon margin 6 |
| Pagination | page indicator gap 8; page input width 72 with 8 spacing |
| Calendar | day cell 32 (Legacy 28); nav margin 12 (8 with year picker); year picker margin 16 |
| File drop | 1px border (Legacy 2px) |

## Navigation

| Part | Light, Dark | Legacy |
| --- | --- | --- |
| Global nav card margin | 12 (6 collapsed) | 0 |
| Global nav card width | 256 (104 collapsed) | 238 (94 collapsed) |
| Main nav padding | 12, items 4 apart | 0 |
| Main nav item | 44 tall (icon block 36 + 4 top and bottom) | 6 vertical padding |
| Sub nav padding | 12, items 4 apart, title 20px | 12 padding, title 22px |
| Sub nav item | 8 padding, radius 12 | 12 padding, radius 0 |
| Side nav bar (package) | 94 wide (60 collapsed), radius 16 | 84 wide (54 collapsed), radius 0 |

`src/GlobalNav.tsx` (Light and Dark) reads these values from the theme tokens, so the sizes above are what it draws. The one
value it takes from Figma is the sub nav title: 24px instead of 20px. The Alert in `src/FigmaAlert.tsx` reads the
paddings above from the Alert tokens and uses `gap.buttons` (12) and `general.spaceMd` (12) between its parts.

## Rules of thumb

1. Don't add padding that a component already has: Modal body 24, Tab panel 12, Card by width, Table cell 12 by 8, Pill and Tag none.
2. Use the component's size prop first (button `size`, input `size`), then a spacing token for what's around it.
3. Never type a pixel gap between buttons or inputs. The value differs in Legacy (buttons 8, form label gap 12).
4. Check Legacy for any layout that depends on a control's height: inputs and buttons are 2 to 4px shorter there.
