# Spacing between components

From the InstUI "Layout Spacing" guide (`docs/instui-site/layout-spacing.md`, source:
https://instructure.design/layout-spacing). Re-checked on 2026-12-02 against InstUI 11.7.11: the guide text is
unchanged since 11.7.9, and the values below were read from the installed theme objects of `canvas` (Legacy),
`canvasHighContrast`, `light` and `dark`. Needs InstUI 11.7 or newer. The tokens type-check and work on
`margin` and `padding` props, for example `margin="general.spaceMd"`.

Pick the token by meaning. Some share a value, so use the semantic one for its job (for example
`gap.buttons` between buttons, not `general.spaceMd`).

## Gaps between things

| Between | Token | Light and Dark | Legacy |
| --- | --- | --- | --- |
| Page sections | `gap.sections` | 48 | 48 |
| Buttons | `gap.buttons` | 12 | **8** |
| Small cards | `gap.cards.sm` | 12 | 12 |
| Medium cards | `gap.cards.md` | 16 | 16 |
| Large cards | `gap.cards.lg` | 24 | 24 |
| Nested cards inside a small card | `gap.cards.nestedContainers.sm` | 8 | 8 |
| Nested cards inside a medium card | `gap.cards.nestedContainers.md` | 12 | 12 |
| Nested cards inside a large card | `gap.cards.nestedContainers.lg` | 16 | 16 |
| Inputs side by side | `gap.inputs.horizontal` | 12 | 12 |
| Inputs stacked | `gap.inputs.vertical` | 16 | 16 |

Mixed card sizes use the gap for the larger card (Figma Spacing guide).

**One difference between themes.** The guide says every theme resolves a token to the same value. In 11.7.11 that is true
for every token except `gap.buttons`: it is 12px in Light and Dark and 8px in Legacy (and Legacy high contrast). Use the token,
not a pixel value, so each theme gets its own gap. In plain `div` boxes, read it from `useSurfaceTokens().gapButtons`
(`src/appTheme.ts`) instead of typing 12.

## Padding

| Where | Token | Pixels |
| --- | --- | --- |
| Small card | `padding.card.sm` | 8 |
| Medium card | `padding.card.md` | 12 |
| Large card | `padding.card.lg` | 16 |

These three are the only padding tokens you can pass to a `padding` prop. The theme also has container paddings of 8, 12, 16, 24 and
32 (`padding.container.xxs` to `lg`), but they are not exposed as prop tokens. Use `general.spaceXl` (24) and `general.space2xl` (32)
when you need those values.

## General scale

`general.spaceNone` 0 · `general.space2xs` 2 · `general.spaceXs` 4 · `general.spaceSm` 8 ·
`general.spaceMd` 12 · `general.spaceLg` 16 · `general.spaceXl` 24 · `general.space2xl` 32

Theme breakpoints (same in all four themes): sm 30em (480px), md 48em (768px), lg 64em (1024px), xl 80em (1280px).

## The Card component (new in 11.7.10)

`Card` and `ImageCard` are in the package now (`import { Card, ImageCard } from '@instructure/ui/v11_7'`). Don't build a card from `View` any more.
A Card sets its own padding and radius from its own width (a container query), not from the screen, so the same markup fits a narrow
sidebar and a wide column. All themes have Card tokens, so it works in Legacy, Light and Dark.

| Card width | Base padding | Base radius (Light, Dark) | Nested padding | Nested radius (Light, Dark) |
| --- | --- | --- | --- | --- |
| under 320px (20rem) | 12 | 12 | 8 | 8 |
| 320px to 640px | 16 | 16 | 12 | 8 |
| 640px (40rem) and wider | 24 | 16 | 16 | 12 |

Legacy uses a 4px radius for every size. Base cards have a shadow and the container background. Nested cards have a muted 1px border and no shadow,
and go inside a base card. `ImageCard` uses the same padding, with 16, 20 or 24px between image and text (small, medium, large) and 8px
between title and content. Card padding is not the same as `padding.card.*` above: those tokens are for your own containers.

## What components already include

Titles, tabs, buttons, form fields, tables, modals and the rest set their own padding and gaps, and some differ in Legacy. Check
`docs/component-spacing.md` before adding space around them.

## How to use

- `margin` and `padding` props accept tokens and the CSS-style 1 to 4 value shorthand:
  `margin="0 gap.buttons 0 0"`, `padding="padding.card.lg"`.
- `View` ignores layout styles such as `flex` and `gap`, but its `margin` and `padding` props work.
  For flex gaps in plain `div` boxes, read the value from `useSurfaceTokens()` in `src/appTheme.ts` (`space.xs` to `space.xxl`,
  `gapButtons`, `gapInputs`, `gapCards`) so Legacy, Light and Dark each use their own value.
- Don't use the older `space0` to `space60`, `sections`, `buttons` names or the `xxSmall`, `small`,
  `medium`, `large` keywords in new layouts. They only exist so old pages keep working.

## Page layout spacing in this repo

These come from the Figma wrapper, not from the InstUI guide (details in `docs/wrapper.md`):

| What | Space |
| --- | --- |
| Container padding around the page | 32 |
| Areas inside the content row | 24 |
| Header rows (breadcrumb row, title, description, actions, tabs, filters) | 24 apart |
| Header to content row | 32 |
| Tab list to the filter row below it (Light and Dark) | 24 (`space.xl`) |
| Filter row to the card below it (Light and Dark) | 32 (`space.xxl`) |
| Padding of a card with a large title (Light and Dark) | 32 (`space.xxl`) |

Legacy keeps its own spacing: 12 under the tabs and 16 between the filters and the content.
