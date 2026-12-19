import { useEffect } from 'react'

const DEFAULT_DESC =
  'Mising Archives is an independent, community-led initiative to preserve and share knowledge about the Mising Tribe.'

export function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} — Mising Archives` : 'Mising Archives'

    const descEl = document.querySelector('meta[name="description"]')
    if (descEl && description) {
      descEl.setAttribute('content', description)
    }

    const canonEl = document.querySelector('link[rel="canonical"]')
    if (canonEl) {
      canonEl.setAttribute('href', `${window.location.origin}${window.location.pathname}`)
    }

    return () => {
      document.title = 'Mising Archives'
      if (descEl) descEl.setAttribute('content', DEFAULT_DESC)
    }
  }, [title, description])
}