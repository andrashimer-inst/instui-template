import { useEffect, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import {
  Alert,
  IconButton,
  IconCheckMarkLine,
  IconInfoLine,
  IconNoLine,
  IconWarningLine,
  IconXLine,
  ScreenReaderContent,
  Transition,
  View,
} from '@instructure/ui/v11_7'
import { THEMES, shadowCss, useAppThemeKey, useSurfaceTokens } from './appTheme'

// Alert as designed in Figma for the new themes (Light, Dark): the look follows Figma.
// The package Alert (v2) puts the new colors into the old layout (icon box with a divider),
// so this component draws the Figma layout instead. It reads every color, radius, shadow and
// padding from the active theme's own Alert tokens, and the gaps from the spacing tokens.
// How it behaves follows the InstUI Alert docs (docs/instui-site/Alert.md): it closes itself with a fade
// (or none) and then calls `onDismiss`, closes on Escape when dismissible, can close after a `timeout`,
// can be closed from outside with `open`, and takes a `margin` token. It has no live region
// (`liveRegion`): for that, use the package Alert. In the Legacy theme the package Alert is
// already the Figma legacy design, so it is used as is (with the same props).

type Variant = 'info' | 'success' | 'warning' | 'error'

export type FigmaAlertProps = {
  variant?: Variant
  // floating = solid color, shadow, for page-level messages. inline = tinted, for use inside content.
  type?: 'floating' | 'inline'
  dismissible?: boolean
  // Called after the alert has closed (after the fade, when there is one).
  onDismiss?: () => void
  closeLabel?: string
  // Spacing around the alert, a margin token such as "general.spaceMd 0". Default: none.
  margin?: string
  // Closes the alert by itself after this many milliseconds. 0 (default) keeps it open.
  timeout?: number
  // How it leaves when closed: fade (default) or none.
  transition?: 'fade' | 'none'
  // Set to false to close the alert from outside.
  open?: boolean
  // Text read before the message. Default: the variant name, for example "Success:".
  variantScreenReaderLabel?: string
  // Optional buttons shown under the message (at most one primary and one secondary).
  actions?: ReactNode
  children: ReactNode
}

const ICONS: Record<Variant, ReactNode> = {
  info: <IconInfoLine />,
  success: <IconCheckMarkLine />,
  warning: <IconWarningLine />,
  error: <IconNoLine />,
}

const LABELS: Record<Variant, string> = {
  info: 'Information:',
  success: 'Success:',
  warning: 'Warning:',
  error: 'Error:',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveTokens(theme: any) {
  const nt = theme.newTheme
  const semantic = nt.semantics(nt.primitives)
  const alert = nt.components.Alert(semantic)
  const shadow = nt.sharedTokens(semantic).boxShadow.elevation4
  return { alert, text: semantic.color.text, shadow }
}

// Turns a token (a color, or { value, modify: alpha }) into a CSS color.
function cssColor(token: unknown): string {
  if (typeof token === 'string') return token
  const t = token as { value: string; modify?: { value: number } }
  if (t.modify && /^#[0-9a-f]{6}$/i.test(t.value)) {
    const n = parseInt(t.value.slice(1), 16)
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${t.modify.value})`
  }
  return t.value
}

const KEY: Record<Variant, string> = { info: 'info', success: 'success', warning: 'warning', error: 'danger' }

export default function FigmaAlert(props: FigmaAlertProps) {
  const themeKey = useAppThemeKey()

  if (themeKey === 'legacy') {
    const { variant = 'info', type = 'floating', dismissible, closeLabel = 'Close alert', margin = '0', variantScreenReaderLabel } = props
    return (
      <Alert
        variant={variant}
        hasShadow={type === 'floating'}
        margin={margin as never}
        renderCloseButtonLabel={dismissible ? closeLabel : undefined}
        onDismiss={props.onDismiss}
        timeout={props.timeout}
        transition={props.transition}
        open={props.open}
        variantScreenReaderLabel={variantScreenReaderLabel}
      >
        {props.children}
      </Alert>
    )
  }
  return <ModernAlert {...props} themeKey={themeKey} />
}

function ModernAlert({
  themeKey,
  variant = 'info',
  type = 'floating',
  dismissible = false,
  onDismiss,
  closeLabel = 'Close alert',
  margin = '0',
  timeout = 0,
  transition = 'fade',
  open = true,
  variantScreenReaderLabel,
  actions,
  children,
}: FigmaAlertProps & { themeKey: Exclude<ReturnType<typeof useAppThemeKey>, 'legacy'> }) {
  const t = useSurfaceTokens()
  const [isOpen, setIsOpen] = useState(true)
  const close = () => {
    setIsOpen(false)
    // With a fade, onDismiss runs when the fade has finished (Transition onExited).
    if (transition === 'none') onDismiss?.()
  }
  // The page can close the alert with `open={false}`.
  useEffect(() => {
    if (!open) setIsOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  useEffect(() => {
    if (!timeout || timeout <= 0) return
    const id = setTimeout(() => {
      setIsOpen(false)
      if (transition === 'none') onDismiss?.()
    }, timeout)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeout])

  const { alert, text, shadow } = resolveTokens(THEMES[themeKey])
  const k = KEY[variant]
  const floating = type === 'floating'
  // Figma: floating warning keeps dark/base text; the other floating alerts use text on color.
  const onColor = floating && variant !== 'warning'
  const textColor = onColor ? text.onColor : text.base
  const iconColor = floating ? textColor : text[variant]
  const background = cssColor(alert[floating ? `${k}Background` : `${k}BackgroundInline`])
  const border = cssColor(alert[floating ? `${k}BorderColor` : `${k}BorderColorInline`])
  const boxShadow = floating ? shadowCss(shadow) : undefined

  const box = (
    <View as="div" margin={margin as never}>
      <div
        role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}
        onKeyUp={(event: KeyboardEvent) => {
          if (dismissible && event.key === 'Escape') close()
        }}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          boxSizing: 'border-box',
          overflow: 'hidden',
          background,
          color: textColor,
          border: `${alert.borderWidth} solid ${border}`,
          borderRadius: alert.borderRadius,
          boxShadow,
          fontFamily: alert.contentFontFamily,
          fontSize: alert.contentFontSize,
          fontWeight: alert.contentFontWeight,
          lineHeight: alert.contentLineHeight,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            color: iconColor,
            padding: `${alert.iconPaddingVertical} ${alert.iconPaddingRight} ${alert.iconPaddingVertical} ${alert.iconPaddingLeft}`,
          }}
        >
          {ICONS[variant]}
        </div>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: t.space.md,
            padding: `${alert.contentPaddingVertical} ${alert.contentPaddingHorizontal}`,
          }}
        >
          <div>
            <ScreenReaderContent>{variantScreenReaderLabel ?? LABELS[variant]}</ScreenReaderContent>
            {children}
          </div>
          {actions && <div style={{ display: 'flex', gap: t.gapButtons }}>{actions}</div>}
        </div>
        {dismissible && (
          <div style={{ padding: `${alert.closeButtonMarginTop} ${alert.closeButtonMarginRight} 0 0` }}>
            <IconButton
              size="small"
              withBackground={false}
              withBorder={false}
              color={onColor ? 'primary-inverse' : 'primary'}
              screenReaderLabel={closeLabel}
              onClick={close}
            >
              <IconXLine />
            </IconButton>
          </div>
        )}
      </div>
    </View>
  )

  if (transition === 'none') return isOpen ? box : null
  return (
    <Transition type="fade" transitionOnMount in={isOpen} unmountOnExit onExited={onDismiss}>
      {box}
    </Transition>
  )
}
