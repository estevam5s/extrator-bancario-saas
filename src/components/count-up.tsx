'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

type CountUpProps = {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  duration?: number
}

export default function CountUp({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 2000,
}: CountUpProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const ref = useRef<HTMLSpanElement | null>(null)
  const frameRef = useRef<number | null>(null)
  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? value : 0)
  const [hasAnimated, setHasAnimated] = useState(prefersReducedMotion)

  useEffect(() => {
    const element = ref.current

    if (!element || hasAnimated) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return
        }

        setHasAnimated(true)
        const start = performance.now()

        const tick = (timestamp: number) => {
          const progress = Math.min((timestamp - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setDisplayValue(value * eased)

          if (progress < 1) {
            frameRef.current = window.requestAnimationFrame(tick)
          }
        }

        frameRef.current = window.requestAnimationFrame(tick)
        observer.disconnect()
      },
      {
        threshold: 0.4,
      },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()

      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current)
      }
    }
  }, [duration, hasAnimated, value])

  const formattedValue = useMemo(() => {
    const formatter = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })

    return `${prefix}${formatter.format(displayValue)}${suffix}`
  }, [decimals, displayValue, prefix, suffix])

  return <span ref={ref}>{formattedValue}</span>
}