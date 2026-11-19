import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** On navigation, jumps to the top of the new page (or to the #hash target if there is one). */
export function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
