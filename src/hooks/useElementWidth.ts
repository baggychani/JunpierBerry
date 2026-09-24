import { useLayoutEffect, useRef, useState } from 'react'

/** 요소의 실제 렌더링 너비(px). SVG를 viewBox 스케일 없이 실제 픽셀로 그리기 위해 쓴다 */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.getBoundingClientRect().width)
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}
