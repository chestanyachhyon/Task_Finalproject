import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const COLOR_MAP = {
  white: '#ffffff',
  dark: '#0f172a',
  accent: 'var(--accent-hex)',
}

function resolveAutoColor() {
  if (typeof document === 'undefined') return 'white'
  return document.documentElement.classList.contains('theme-light') ? 'accent' : 'white'
}

/**
 * TaskHub mascot logo. Color adapts to the page:
 * - white → dark backgrounds (landing, sidebar, purple gradients)
 * - dark → light backgrounds needing high contrast
 * - accent → follows Settings accent color (login, payment, invites)
 * - auto → white on dark theme, accent on light theme
 */
export default function BrandLogo({
  color = 'auto',
  size = 40,
  withText = false,
  text = 'TaskHub Pro',
  textClassName = '',
  subtitleClassName = '',
  className = '',
  to,
  subtitle,
}) {
  const [autoColor, setAutoColor] = useState(resolveAutoColor)

  useEffect(() => {
    if (color !== 'auto') return undefined
    const sync = () => setAutoColor(resolveAutoColor())
    sync()
    const obs = new MutationObserver(sync)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [color])

  const resolved = color === 'auto' ? autoColor : color
  const fill = COLOR_MAP[resolved] || COLOR_MAP.white

  const mark = (
    <span
      className="inline-block shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: fill,
        WebkitMaskImage: 'url(/logo.png)',
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskImage: 'url(/logo.png)',
        maskSize: 'contain',
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
      }}
      role="img"
      aria-label="TaskHub Pro"
    />
  )

  const content = (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      {mark}
      {(withText || subtitle) && (
        <span className="min-w-0 flex flex-col">
          {withText && (
            <span className={`font-bold leading-tight truncate ${textClassName || (resolved === 'white' ? 'text-white' : 'text-app')}`}>
              {text}
            </span>
          )}
          {subtitle && (
            <span className={`text-xs truncate ${subtitleClassName || 'opacity-60'}`}>{subtitle}</span>
          )}
        </span>
      )}
    </span>
  )

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center hover:opacity-90 transition">
        {content}
      </Link>
    )
  }
  return content
}
