import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface BookmarkletLinkProps {
  href: string
  className?: string
  title?: string
  ariaLabel?: string
  id?: string
  children: ReactNode
}

/**
 * Renders a native draggable `<a href="javascript:...">` link by synchronizing
 * the DOM `href` attribute via ref so browsers get genuine drag-to-bookmarks-bar
 * support while avoiding React's `javascript:` URL console warning.
 */
export function BookmarkletLink({
  href,
  className,
  title,
  ariaLabel,
  id,
  children,
}: BookmarkletLinkProps) {
  const linkRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    const el = linkRef.current
    if (!el) return
    if (href) {
      el.setAttribute('href', href)
    } else {
      el.removeAttribute('href')
    }
  }, [href])

  return (
    <a
      ref={linkRef}
      id={id}
      draggable={Boolean(href)}
      className={className}
      title={title}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  )
}
