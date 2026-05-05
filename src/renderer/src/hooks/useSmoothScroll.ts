import { useEffect, RefObject } from 'react'

export function useSmoothScroll(containerRef: RefObject<HTMLElement | null>, scrollAmount = 800) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const container = containerRef.current
      if (!container) return

      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault()
        container.scrollBy({
          top: scrollAmount,
          behavior: 'smooth'
        })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        container.scrollBy({
          top: -scrollAmount,
          behavior: 'smooth'
        })
      } else if (e.key === 'PageDown') {
        e.preventDefault()
        container.scrollBy({
          top: container.clientHeight * 0.9,
          behavior: 'smooth'
        })
      } else if (e.key === 'PageUp') {
        e.preventDefault()
        container.scrollBy({
          top: -container.clientHeight * 0.9,
          behavior: 'smooth'
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [containerRef, scrollAmount])
}
