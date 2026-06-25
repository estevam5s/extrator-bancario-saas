'use client'

import { useEffect, useState } from 'react'

type NavbarProps = {
  children: React.ReactNode
}

export default function Navbar({ children }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const update = () => {
      setIsScrolled(window.scrollY > 80)
    }

    update()

    if (mediaQuery.matches) {
      window.addEventListener('scroll', update, { passive: true })
      return () => window.removeEventListener('scroll', update)
    }

    let ticking = false

    const onScroll = () => {
      if (ticking) {
        return
      }

      ticking = true

      window.requestAnimationFrame(() => {
        update()
        ticking = false
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        isScrolled
          ? 'border-white/16 bg-black/78 backdrop-blur-xl'
          : 'border-white/12 bg-black'
      }`}
    >
      {children}
    </div>
  )
}