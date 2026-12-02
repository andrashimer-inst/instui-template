import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FocusEvent, MouseEvent, ReactNode } from 'react'
import {
  Avatar,
  Badge,
  BookTextInstUIIcon,
  CalendarDaysInstUIIcon,
  CanvasLogoInstUIIcon,
  CheckInstUIIcon,
  ChevronLeftInstUIIcon,
  ChevronRightInstUIIcon,
  CircleQuestionMarkInstUIIcon,
  ClockInstUIIcon,
  CondensedButton,
  EyeOffInstUIIcon,
  InboxInstUIIcon,
  LayoutDashboardInstUIIcon,
  PanelLeftCloseInstUIIcon,
  PanelLeftOpenInstUIIcon,
  PlusInstUIIcon,
  Drilldown,
  Heading,
  IconButton,
  ScreenReaderContent,
  Text,
  Tooltip,
  View,
} from '@instructure/ui/v11_7'
import { useAppThemeKey, useSurfaceTokens } from './appTheme'
import LegacyNav from './LegacyNav'
import type { TrayCourse } from './LegacyNav'

// Desktop Global Nav, matching the Figma "GlobalNav/desktop (beta)" layout:
// institution, account, primary items, collapse button, product logo.
// Built from InstUI components because the beta GlobalNav isn't in the package.

export type NavKey = 'Dashboard' | 'Courses' | 'Calendar' | 'Inbox' | 'History' | 'Help' | 'Custom'

type NavItem = {
  key: NavKey
  icon: ReactNode
  hasSubMenu?: boolean
  count?: number
}

// Light and Dark nav items. The icons are the Figma ones (the new icon set).
const NAV: NavItem[] = [
  { key: 'Dashboard', icon: <LayoutDashboardInstUIIcon size="lg" /> },
  { key: 'Courses', icon: <BookTextInstUIIcon size="lg" />, hasSubMenu: true },
  { key: 'Calendar', icon: <CalendarDaysInstUIIcon size="lg" /> },
  { key: 'Inbox', icon: <InboxInstUIIcon size="lg" />, count: 9 },
  { key: 'History', icon: <ClockInstUIIcon size="lg" /> },
  { key: 'Help', icon: <CircleQuestionMarkInstUIIcon size="lg" /> },
  { key: 'Custom', icon: <PlusInstUIIcon size="lg" /> },
]


const row = { display: 'flex', alignItems: 'center', gap: 8 } as const

// Courses sub navigation (Figma "Multilevel Navigation Flow"): level 1 lists Overview, My courses
// (opens level 2) and Course catalog. Sample data only.
const COURSES_SUB = ['Overview', 'My courses', 'Course catalog']
const MY_COURSES = [
  'CS101: Intro to Computer Science',
  'CALC2: Advanced Calculus',
  'ENG1: College Writing',
  'HIST101: World History',
]
type SubNav = 'course' | 'courses' | 'my-courses'

export type CourseNavItem = { label: string; unpublished?: boolean; current?: boolean }
// The navigation of the course the user is in (Home, Announcements, ...). In Light and Dark it
// lives in the Courses sub navigation. In Legacy the page shows it itself, as in Canvas today.
export type CourseNav = { name: string; items: CourseNavItem[] }


export type GlobalNavProps = {
  course?: CourseNav
  activeNav?: NavKey
  institutionName?: string
  userName?: string
  userRole?: string
  // Legacy only (the Canvas bar, see LegacyNav.tsx). Light and Dark ignore these.
  courseList?: TrayCourse[]
  onNavigate?: (label: string) => void
  onOpenCourse?: (course: TrayCourse) => void
}

// Legacy gets the Canvas bar (`LegacyNav`). Light and Dark get the floating card nav below.
export default function GlobalNav(props: GlobalNavProps) {
  const themeKey = useAppThemeKey()
  if (themeKey === 'legacy') {
    return (
      <LegacyNav
        activeNav={props.activeNav ?? 'Dashboard'}
        courseList={props.courseList}
        onNavigate={props.onNavigate}
        onOpenCourse={props.onOpenCourse}
      />
    )
  }
  return <ModernNav {...props} />
}

type Tokens = ReturnType<typeof useSurfaceTokens>

// Sub navigation options use the SubNavItem tokens of the InstUI GlobalNav (padding, font size, line height).
// When the Drilldown opens a deeper level or goes back, it puts focus on the menu itself. The InstUI GlobalNav
// puts it on an item instead: the first item of a deeper level, or the item that opened the level when going
// back (here only "My courses" opens a level).
const moveFocusToOption = (menu: HTMLElement) => {
  // The back item of a deeper level ("Courses") is the first menu item. Skip it.
  const options = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter(
    (o) => o.textContent?.trim() !== 'Courses',
  )
  const opener = options.find((o) => o.textContent?.trim() === 'My courses')
  ;(opener ?? options[0])?.focus()
}
const optionFocus = (event: FocusEvent<HTMLElement>) => {
  const menu = event.target
  if (menu.getAttribute('role') === 'menu') setTimeout(() => moveFocusToOption(menu), 0)
}
// A click opens or leaves a level too. Check again once the Drilldown has settled.
const optionClick = (event: MouseEvent<HTMLElement>) => {
  const wrapper = event.currentTarget
  for (const delay of [150, 400]) {
    setTimeout(() => {
      const active = document.activeElement as HTMLElement | null
      if (active && wrapper.contains(active) && active.getAttribute('role') === 'menu') moveFocusToOption(active)
    }, delay)
  }
}

const optionTheme = (nav: Tokens['nav']) => ({
  paddingVertical: nav.optionPadding,
  paddingHorizontal: nav.optionPadding,
  iconPadding: nav.optionPadding,
  // keyboard highlight looks like hover (Figma SubNavItem states: base, hover, pressed, current)
  highlightedBackground: nav.optionHoverBackground,
  fontSize: nav.optionFontSize,
  lineHeight: nav.optionLineHeight,
})

// One main navigation item (Figma: 44px tall, 36px icon container, 8px side padding, 8px gap). The
// page you are on is filled ("current"); an item whose sub navigation is open is tinted ("selected").
function NavButton({
  buttonRef,
  t,
  icon,
  label,
  current,
  selected,
  iconOnly,
  count,
  hasSub,
  expanded,
  onClick,
}: {
  buttonRef?: (el: HTMLButtonElement | null) => void
  t: Tokens
  icon: ReactNode
  label: string
  current?: boolean
  selected?: boolean
  iconOnly?: boolean
  count?: number
  hasSub?: boolean
  expanded?: boolean
  onClick?: () => void
}) {
  const [hover, setHover] = useState(false)
  const { nav } = t
  const background = current
    ? nav.itemCurrentBackground
    : selected
      ? nav.itemSelectedBackground
      : hover
        ? nav.itemHoverBackground
        : 'transparent'
  const unread = count ? <ScreenReaderContent>{`${count} unread`}</ScreenReaderContent> : null
  return (
    <button
      ref={buttonRef}
      type="button"
      className="gnav-item"
      aria-current={current ? 'page' : undefined}
      aria-expanded={hasSub ? expanded : undefined}
      aria-label={iconOnly ? (count ? `${label}, ${count} unread` : label) : undefined}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: iconOnly ? 'center' : 'flex-start',
        gap: t.space.sm,
        width: iconOnly ? `calc(${nav.iconWrapperHeight} + 2 * ${nav.itemVerticalPadding} )` : '100%',
        height: `calc(${nav.iconWrapperHeight} + 2 * ${nav.itemVerticalPadding})`,
        margin: 0,
        padding: iconOnly ? 0 : `0 ${t.space.sm}`,
        border: 0,
        borderRadius: t.radiusMd,
        background,
        color: current ? nav.itemCurrentText : nav.textColor,
        font: 'inherit',
        fontFamily: t.fontFamily,
        fontSize: '1rem',
        lineHeight: 1.5,
        textAlign: 'start',
        cursor: 'pointer',
      }}
    >
      <span
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: nav.iconWrapperHeight }}
        aria-hidden={iconOnly ? undefined : 'true'}
      >
        {iconOnly && count ? (
          <Badge count={count} placement="top end">
            {icon}
          </Badge>
        ) : (
          icon
        )}
      </span>
      {!iconOnly && (
        <>
          <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
          {count ? (
            <>
              {/* The number is read through the "unread" text, so hide it here to avoid saying it twice. */}
              <span aria-hidden="true" style={{ display: 'flex' }}>
                <Badge standalone count={count} />
              </span>
              {unread}
            </>
          ) : null}
          {hasSub ? <ChevronRightInstUIIcon size="md" /> : null}
        </>
      )}
    </button>
  )
}

function ModernNav({
  course,
  activeNav = 'Dashboard',
  institutionName = 'Instructure',
  userName = 'User Name',
  userRole = 'student',
}: GlobalNavProps) {
  const [collapsed, setCollapsed] = useState(false)
  // Which sub navigation is open (null = closed) and which course the user went to.
  const [subNav, setSubNav] = useState<SubNav | null>(null)
  const [lastSubNav, setLastSubNav] = useState<SubNav>(course ? 'course' : 'courses')
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const t = useSurfaceTokens()
  const { nav } = t
  const openSub = (level: SubNav | null) => {
    setSubNav(level)
    if (level) setLastSubNav(level)
  }
  // Focus (from the InstUI GlobalNav docs): opening a sub navigation or a deeper level moves focus to its first
  // item, and closing it returns focus to the rail item that opened it. The page loads without moving focus.
  const panelRef = useRef<HTMLDivElement | null>(null)
  const coursesButton = useRef<HTMLButtonElement | null>(null)
  const focusTarget = useRef<'panel' | 'rail' | null>(null)
  const focusText = useRef<string | null>(null)
  const openedByUser = (level: SubNav | null, focusOption?: string) => {
    focusTarget.current = level ? 'panel' : 'rail'
    focusText.current = focusOption ?? null
    openSub(level)
  }
  useEffect(() => {
    const target = focusTarget.current
    focusTarget.current = null
    if (target === 'panel') {
      // The first option; when a level has none (it shows other content), its first button (the close handle).
      const options = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
      const first =
        options.find((o) => focusText.current && o.textContent?.trim() === focusText.current) ??
        options[0] ??
        panelRef.current?.querySelector<HTMLElement>('button')
      first?.focus()
    } else if (target === 'rail') {
      coursesButton.current?.focus()
    }
  }, [subNav])
  // Going to a course makes both "Courses" and that course the current location.
  const currentNav: NavKey = selectedCourse ? 'Courses' : activeNav
  // Figma (Dismiss and collapse behavior): the nav card has a 12px margin and 232px width. Collapsed,
  // the margin is 6px and the main navigation is 60px wide, icons only. The 32px sub navigation strip
  // stays in both states.
  const margin = collapsed ? nav.minimizedMargin : nav.margin
  const padX = collapsed ? t.space.sm : nav.mainNavMargin

  return (
    <div style={{ position: 'sticky', top: 0, height: '100vh', padding: margin, boxSizing: 'border-box', flexShrink: 0 }}>
      <nav
        aria-label="Global navigation"
        style={{
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          background: nav.backgroundColor,
          color: nav.textColor,
          // The 1px border is drawn inside the card, so the card is exactly 232px wide as in Figma.
          boxShadow: `inset 0 0 0 ${t.borderWidth} ${nav.borderColor}, ${t.shadowResting}`,
          borderRadius: collapsed ? nav.minimizedBorderRadius : t.radius,
          overflow: 'hidden',
        }}
      >
        {/* Main navigation: 200px expanded, 60px collapsed */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: nav.mainNavGap,
            height: '100%',
            boxSizing: 'border-box',
            width: collapsed ? '3.75rem' : nav.mainNavWidth,
            flexShrink: 0,
            paddingTop: collapsed ? 0 : nav.mainNavMargin,
          }}
        >
          {/* Institution */}
          {collapsed ? (
            <div
              style={{
                height: '3.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderBottom: `${t.borderWidth} solid ${nav.borderColor}`,
                boxSizing: 'border-box',
                flexShrink: 0,
              }}
            >
              <Avatar name={institutionName} shape="rectangle" size="small" />
            </div>
          ) : (
            <div style={{ ...row, gap: t.space.md, padding: t.space.sm, margin: `0 ${padX}`, flexShrink: 0 }}>
              <Avatar name={institutionName} shape="rectangle" size="small" />
              <Text variant="contentImportant">{institutionName}</Text>
            </div>
          )}

          {/* Account */}
          <div style={{ padding: `0 ${padX}`, flexShrink: 0 }}>
            {collapsed ? (
              <Tooltip renderTip={`${userName}, ${userRole}`} placement="end">
                <button
                  type="button"
                  className="gnav-item"
                  aria-label={`Account, ${userName}`}
                  style={{
                    boxSizing: 'border-box',
                    width: '2.75rem',
                    height: '2.75rem',
                    padding: 0,
                    border: 0,
                    borderRadius: t.radiusMd,
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Avatar name={userName} size="x-small" />
                </button>
              </Tooltip>
            ) : (
              <div
                style={{
                  ...row,
                  boxSizing: 'border-box',
                  height: '3rem',
                  padding: `0.375rem ${t.space.sm}`,
                  border: `${t.borderWidth} solid ${nav.borderColor}`,
                  borderRadius: t.radiusMd,
                }}
              >
                <Avatar name={userName} size="x-small" />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <Text variant="contentSmall">{userName}</Text>
                  <Text variant="legend">{userRole}</Text>
                </div>
              </div>
            )}
          </div>

          {/* Primary items */}
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: `0 ${padX}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: collapsed ? 'center' : 'stretch',
              gap: nav.navItemsGap,
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
            }}
          >
            {NAV.map(({ key, icon, hasSubMenu, count }) => {
              const current = key === currentNav
              const hasSub = Boolean(hasSubMenu) && subNavEnabledFor(t)
              const button = (
                <NavButton
                  t={t}
                  icon={icon}
                  label={key}
                  current={current}
                  selected={hasSub && subNav !== null}
                  iconOnly={collapsed}
                  count={count}
                  hasSub={hasSub}
                  expanded={subNav !== null}
                  buttonRef={hasSub ? (el) => { coursesButton.current = el } : undefined}
                  onClick={() => {
                    if (hasSub) openedByUser(subNav ? null : course ? 'course' : 'courses')
                    else openSub(null)
                  }}
                />
              )
              return (
                <li key={key} style={{ width: collapsed ? undefined : '100%' }}>
                  {collapsed ? (
                    <Tooltip renderTip={key} placement="end">
                      {button}
                    </Tooltip>
                  ) : (
                    button
                  )}
                </li>
              )
            })}
          </ul>

          {/* Collapse */}
          <div style={{ padding: `0 ${collapsed ? '0.625rem' : padX}`, flexShrink: 0 }}>
            {collapsed ? (
              <Tooltip renderTip="Expand sidebar" placement="end">
                <IconButton
                  screenReaderLabel="Expand sidebar"
                  withBackground={false}
                  withBorder={false}
                  onClick={() => setCollapsed(false)}
                >
                  <PanelLeftOpenInstUIIcon />
                </IconButton>
              </Tooltip>
            ) : (
              <button
                type="button"
                className="gnav-item"
                onClick={() => setCollapsed(true)}
                style={{
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: t.space.sm,
                  width: '100%',
                  height: '2.5rem',
                  padding: `0 ${t.space.lg}`,
                  margin: 0,
                  border: 0,
                  borderRadius: t.radiusMd,
                  background: 'transparent',
                  color: nav.textColor,
                  fontFamily: t.fontFamily,
                  fontSize: '1rem',
                  fontWeight: 500,
                  lineHeight: 1.25,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                <PanelLeftCloseInstUIIcon />
                Collapse sidebar
              </button>
            )}
          </div>

          {/* Product logo */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              height: collapsed ? '3.75rem' : '3.5rem',
              margin: collapsed ? 0 : `0 ${padX} ${nav.mainNavMargin}`,
              borderTop: `${t.borderWidth} solid ${nav.borderColor}`,
              flexShrink: 0,
            }}
          >
            {/* The package has the Canvas mark but not the full wordmark: mark plus text stands in for it. */}
            <span style={{ display: 'flex', alignItems: 'center', gap: t.space.sm }}>
              <CanvasLogoInstUIIcon size="lg" inline={false} />
              {!collapsed && <Text variant="contentImportant">Canvas</Text>}
            </span>
          </div>
        </div>

        {/* Sub navigation: a 32px strip when closed, a 200px panel when open (Figma) */}
        {subNavEnabledFor(t) && (
          <div
            ref={panelRef}
            style={{
              width: subNav ? nav.subNavWidth : nav.subNavStripWidth,
              flexShrink: 0,
              height: '100%',
              boxSizing: 'border-box',
              borderLeft: `${t.borderWidth} solid ${nav.borderColor}`,
              padding: subNav ? nav.subNavPadding : `${nav.subNavPadding} 0`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: subNav ? 'stretch' : 'center',
              gap: nav.subNavGap,
              // Sub navigation option spacing and radius come from the SubNav and SubNavItem tokens (see index.css).
              ['--subnav-items-gap' as string]: nav.subNavItemsGap,
              ['--subnav-item-radius' as string]: nav.optionRadius,
              ['--subnav-hover' as string]: nav.optionHoverBackground,
              ['--subnav-active' as string]: nav.optionActiveBackground,
              ['--subnav-current' as string]: nav.optionSelectedBackground,
              ['--subnav-current-text' as string]: nav.optionSelectedText,
              ['--subnav-text' as string]: nav.optionText,
            } as CSSProperties}
          >
            {!subNav ? (
              <Tooltip renderTip="Open sub navigation" placement="end">
                <IconButton
                  size="small"
                  withBackground={false}
                  withBorder={false}
                  screenReaderLabel="Open sub navigation"
                  onClick={() => openedByUser(lastSubNav)}
                >
                  <PanelLeftOpenInstUIIcon />
                </IconButton>
              </Tooltip>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    size="small"
                    withBackground={false}
                    withBorder={false}
                    screenReaderLabel="Close sub navigation"
                    onClick={() => openedByUser(null)}
                  >
                    <PanelLeftCloseInstUIIcon />
                  </IconButton>
                </div>
                {subNav === 'course' && course ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
                      <div style={{ display: 'flex', alignItems: 'center', minHeight: 28 }}>
                        <CondensedButton renderIcon={<ChevronLeftInstUIIcon />} onClick={() => openedByUser('courses', 'My courses')}>
                          Courses
                        </CondensedButton>
                      </div>
                      <Heading level="h2" variant="titleCardLarge">
                        {selectedCourse ? selectedCourse.split(':')[0] : course.name}
                      </Heading>
                      <View as="div" borderWidth="small 0 0 0" />
                    </div>
                    <div className="subnav-drilldown" onFocus={optionFocus} onClickCapture={optionClick} style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                      <Drilldown
                        key="course"
                        rootPageId="course"
                        width="100%"
                        themeOverride={{ borderColor: 'transparent', borderRadius: '0' }}
                      >
                        <Drilldown.Page id="course">
                          {course.items.map((item) => (
                            <Drilldown.Option
                              themeOverride={optionTheme(nav)}
                              key={item.label}
                              id={item.label}
                              renderAfterLabel={
                                <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                  {item.unpublished && (
                                    <>
                                      <EyeOffInstUIIcon />
                                      <ScreenReaderContent>Unpublished</ScreenReaderContent>
                                    </>
                                  )}
                                  {item.current && (
                                    <span data-current style={{ display: 'flex' }}>
                                      <CheckInstUIIcon />
                                    </span>
                                  )}
                                </span>
                              }
                            >
                              {item.label}
                            </Drilldown.Option>
                          ))}
                        </Drilldown.Page>
                      </Drilldown>
                    </div>
                  </>
                ) : (
                  <div className="subnav-drilldown" onFocus={optionFocus} onClickCapture={optionClick} style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                    <Drilldown
                      key="courses"
                      rootPageId="courses"
                      width="100%"
                      // Figma draws the options directly on the nav, with no box around them.
                      themeOverride={{ borderColor: 'transparent', borderRadius: '0' }}
                    >
                      <Drilldown.Page
                        id="courses"
                        renderTitle={<Heading level="h2" variant="titleCardLarge">Courses</Heading>}
                      >
                        {COURSES_SUB.map((label) =>
                          label === 'My courses' ? (
                            <Drilldown.Option key={label} id={label} subPageId="my-courses" themeOverride={optionTheme(nav)}>
                              {label}
                            </Drilldown.Option>
                          ) : (
                            <Drilldown.Option key={label} id={label} themeOverride={optionTheme(nav)}>
                              {label}
                            </Drilldown.Option>
                          ),
                        )}
                      </Drilldown.Page>
                      <Drilldown.Page
                        id="my-courses"
                        renderTitle={<Heading level="h2" variant="titleCardLarge">My courses</Heading>}
                        renderBackButtonLabel="Courses"
                      >
                        {MY_COURSES.map((name) => (
                          <Drilldown.Option
                              themeOverride={optionTheme(nav)}
                            key={name}
                            id={name}
                            onOptionClick={() => {
                              setSelectedCourse(name)
                              if (course) openSub('course')
                            }}
                            renderAfterLabel={
                              selectedCourse === name ? (
                                <span data-current style={{ display: 'flex' }}>
                                  <CheckInstUIIcon />
                                </span>
                              ) : undefined
                            }
                          >
                            {name}
                          </Drilldown.Option>
                        ))}
                      </Drilldown.Page>
                    </Drilldown>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </nav>
    </div>
  )
}

// Figma's multilevel sub navigation is for the new themes only.
function subNavEnabledFor(t: Tokens) {
  return t.key !== 'legacy'
}
