import React, { useEffect, useRef, useState } from 'react'

/**
 * Scales a fixed-size diagram canvas to fit cleanly inside its container on
 * mobile/tablet screens when fitToWidth is true, or shows it at zoomLevel
 * (e.g., 1 = 100%) with smooth horizontal scrolling when zoomed in.
 */
export default function ScalableTreeFrame({
  canvasWidth,
  canvasHeight,
  fitToWidth = true,
  zoomLevel = 1,
  minScale = 0.34,
  children,
}) {
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(canvasWidth)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const update = () => {
      // Subtract slight padding so borders don't touch container edge
      const w = el.clientWidth
      if (w > 0) setContainerWidth(w)
    }
    update()

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update)
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const fitScale = Math.min(1, Math.max(minScale, (containerWidth - 4) / canvasWidth))
  const scale = fitToWidth ? fitScale : zoomLevel

  const scaledW = Math.round(canvasWidth * scale)
  const scaledH = Math.round(canvasHeight * scale)

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        overflowX: fitToWidth && scaledW <= containerWidth ? 'hidden' : 'auto',
        overflowY: 'hidden',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        justifyContent: scaledW <= containerWidth ? 'center' : 'flex-start',
      }}
    >
      <div
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
