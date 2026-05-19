import { useEffect } from 'react'

export function useEnterKey(enabled, callback) {
  useEffect(() => {
    if (!enabled) return

    const handler = (e) => {
      if (e.key === 'Enter') callback()
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [enabled, callback])
}
