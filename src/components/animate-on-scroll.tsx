'use client'

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'

type AnimateOnScrollProps = {
  children: ReactNode
  className?: string
  delay?: number
  stagger?: number
  threshold?: number
  once?: boolean
}

export default function AnimateOnScroll({
  children,
  className,
  delay = 0,
  stagger = 0,
  threshold = 0.05,
  once = true,
}: AnimateOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') {
      return false
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])
  const [isVisible, setIsVisible] = useState(prefersReducedMotion)

  useEffect(() => {
    const element = ref.current

    if (!element || prefersReducedMotion) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true)

          if (once) {
            observer.disconnect()
          }
        } else if (!once) {
          setIsVisible(false)
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -10% 0px',
      },
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [once, prefersReducedMotion, threshold])

  const items = Children.toArray(children)

  return (
    <div
      ref={ref}
      className={className}
      data-visible={isVisible}
      style={
        {
          '--animation-delay': `${delay}ms`,
        } as React.CSSProperties
      }
    >
      {items.map((child, index) => {
        if (!isValidElement(child)) {
          return child
        }

        const element = child as ReactElement<{
          className?: string
          style?: CSSProperties
        }>

        return cloneElement(element, {
          className: [
            element.props.className,
            'animate-on-scroll-item',
          ]
            .filter(Boolean)
            .join(' '),
          style: {
            ...element.props.style,
            '--stagger-delay': `${delay + index * stagger}ms`,
          } as CSSProperties,
        })
      })}
    </div>
  )
}