import { useLayoutEffect } from 'react'

export function useScrollLock(isLocked) {
  useLayoutEffect(() => {
    if (!isLocked) {
      document.body.style.overflow = ''
      return
    }
    
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isLocked])
}