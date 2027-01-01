import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      return
    }

    const id = hash.slice(1)
    let attempts = 0

    const scroll = () => {
      const el = document.getElementById(id)
      if (el) {
        const headerOffset = 80
        const top = el.getBoundingClientRect().top + window.scrollY - headerOffset
        window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' })
        return
      }
      attempts += 1
      if (attempts < 10) window.setTimeout(scroll, 60)
    }

    // Wait a tick for route render/layout.
    window.setTimeout(scroll, 0)
  }, [pathname, hash])

  return null
}
