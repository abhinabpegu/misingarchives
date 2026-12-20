import React, { useEffect, useMemo, useState } from 'react'
import { Network, List, Maximize2, Minimize2 } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import ScalableTreeFrame from './ScalableTreeFrame'
import NodePopover from './NodePopover'
import {
  MYTHOLOGICAL_NODE_MAP,
  MYTHOLOGICAL_NODES,
  PHASE_META,
  getAncestors,
  getDescendants,
} from '../../data/genealogy'

const DESKTOP_CANVAS_W = 1044
const DESKTOP_CANVAS_H = 688

const MOBILE_CANVAS_W = 480
const MOBILE_CANVAS_H = 780

const DESKTOP_LAYOUT = {
  keyum:       { x: 32,  y: 38,  w: 136, h: 42 },
  yumkang:     { x: 32,  y: 112, w: 136, h: 42 },
  kasi:        { x: 32,  y: 186, w: 136, h: 42 },
  siang:       { x: 28,  y: 260, w: 144, h: 42 },
  abo:         { x: 28,  y: 334, w: 144, h: 42 },
  bomuk:       { x: 32,  y: 408, w: 136, h: 42 },
  mukseng:     { x: 32,  y: 482, w: 136, h: 42 },

  'sedi-melo': { x: 672, y: 28,  w: 176, h: 52 },

  digir:       { x: 315, y: 122, w: 114, h: 42 },
  isikong:     { x: 312, y: 202, w: 120, h: 42 },
  kongki:      { x: 294, y: 298, w: 94,  h: 40 },
  koimang:     { x: 404, y: 298, w: 102, h: 40 },
  kojin:       { x: 315, y: 398, w: 114, h: 42 },
  donyi:       { x: 224, y: 496, w: 134, h: 62 },
  polo:        { x: 380, y: 496, w: 136, h: 62 },

  diling:      { x: 700, y: 122, w: 120, h: 42 },
  litung:      { x: 700, y: 198, w: 120, h: 42 },
  tuye:        { x: 702, y: 274, w: 116, h: 42 },
  yepe:        { x: 702, y: 350, w: 116, h: 42 },
  yidum:        { x: 534, y: 432, w: 136, h: 52 },
  pedong:       { x: 692, y: 432, w: 136, h: 52 },
  supernatural: { x: 532, y: 534, w: 140, h: 60 },
  doni:         { x: 688, y: 534, w: 144, h: 60 },
  dobi:        { x: 882, y: 437, w: 106, h: 42 },
  bini:        { x: 850, y: 540, w: 76,  h: 42 },
  biag:        { x: 942, y: 540, w: 76,  h: 42 },
  'several-descendant': { x: 858, y: 614, w: 160, h: 48 },
}

const MOBILE_LAYOUT = {
  keyum:       { x: 16,  y: 32,  w: 132, h: 42 },
  yumkang:     { x: 174, y: 32,  w: 132, h: 42 },
  kasi:        { x: 332, y: 32,  w: 132, h: 42 },
  siang:       { x: 332, y: 98,  w: 132, h: 42 },
  abo:         { x: 174, y: 98,  w: 132, h: 42 },
  bomuk:       { x: 16,  y: 98,  w: 132, h: 42 },
  mukseng:     { x: 16,  y: 166, w: 132, h: 42 },

  'sedi-melo': { x: 174, y: 161, w: 196, h: 52 },

  digir:       { x: 74,  y: 256, w: 112, h: 40 },
  isikong:     { x: 74,  y: 320, w: 112, h: 40 },
  kongki:      { x: 14,  y: 388, w: 72,  h: 38 },
  kojin:       { x: 94,  y: 388, w: 72,  h: 38 },
  koimang:     { x: 174, y: 388, w: 76,  h: 38 },
  donyi:       { x: 14,  y: 454, w: 108, h: 56 },
  polo:        { x: 140, y: 454, w: 108, h: 56 },

  diling:      { x: 306, y: 256, w: 120, h: 40 },
  litung:      { x: 306, y: 320, w: 120, h: 40 },
  tuye:        { x: 306, y: 388, w: 120, h: 40 },
  yepe:        { x: 306, y: 454, w: 120, h: 40 },
  yidum:        { x: 14,  y: 544, w: 122, h: 50 },
  pedong:       { x: 154, y: 544, w: 134, h: 50 },
  dobi:         { x: 320, y: 549, w: 102, h: 40 },
  supernatural: { x: 14,  y: 632, w: 122, h: 56 },
  doni:         { x: 147, y: 632, w: 148, h: 56 },
  bini:        { x: 306, y: 638, w: 60,  h: 40 },
  biag:        { x: 376, y: 638, w: 60,  h: 40 },
  'several-descendant': { x: 312, y: 706, w: 152, h: 52 },
}

const DESKTOP_EDGES = [
  // Column 1: Primordial evolution
  { id: 'e-keyum-yumkang', from: 'keyum', to: 'yumkang', d: 'M 100 80 L 100 110' },
  { id: 'e-yumkang-kasi',  from: 'yumkang', to: 'kasi',  d: 'M 100 154 L 100 184' },
  { id: 'e-kasi-siang',    from: 'kasi', to: 'siang',    d: 'M 100 228 L 100 258' },
  { id: 'e-siang-abo',     from: 'siang', to: 'abo',     d: 'M 100 302 L 100 332' },
  { id: 'e-abo-bomuk',     from: 'abo', to: 'bomuk',     d: 'M 100 376 L 100 406' },
  { id: 'e-bomuk-mukseng', from: 'bomuk', to: 'mukseng', d: 'M 100 450 L 100 480' },

  // Sweeping transition from Mukseng up to Se:dí — Me:lo
  {
    id: 'e-mukseng-sedi',
    from: 'mukseng',
    to: 'sedi-melo',
    d: 'M 100 524 L 100 552 Q 100 568 118 568 L 188 568 Q 204 568 204 550 L 204 28 Q 204 12 222 12 L 744 12 Q 760 12 760 22 L 760 26',
  },

  // Se:dí — Me:lo branches
  {
    id: 'e-sedi-digir',
    from: 'sedi-melo',
    to: 'digir',
    d: 'M 704 80 L 704 92 Q 704 100 696 100 L 380 100 Q 372 100 372 108 L 372 120',
  },
  {
    id: 'e-sedi-diling',
    from: 'sedi-melo',
    to: 'diling',
    d: 'M 760 80 L 760 120',
  },

  // Middle branch: Dígír -> Írkong -> Kongki / Ko:mang / Ko:jin -> Do:nyi + Po:lo
  { id: 'e-digir-isikong',   from: 'digir', to: 'isikong',   d: 'M 372 164 L 372 200' },
  { id: 'e-isikong-kongki',  from: 'isikong', to: 'kongki',  d: 'M 372 244 L 372 264 Q 372 272 364 272 L 349 272 Q 341 272 341 280 L 341 296' },
  { id: 'e-isikong-koimang', from: 'isikong', to: 'koimang', d: 'M 372 244 L 372 264 Q 372 272 380 272 L 447 272 Q 455 272 455 280 L 455 296' },
  {
    id: 'e-isikong-kojin',
    from: 'isikong',
    to: 'kojin',
    d: 'M 312 223 L 282 223 Q 272 223 272 233 L 272 362 Q 272 372 282 372 L 362 372 Q 372 372 372 382 L 372 396',
  },
  {
    id: 'e-kojin-donyi',
    from: 'kojin',
    to: 'donyi',
    d: 'M 372 440 L 372 460 Q 372 470 360 470 L 304 470 Q 291 470 291 482 L 291 494',
  },

  // Right branch: Dílíng -> ... -> Yi:dum Boté + Pédong -> Do:ni (Abotani) & Do:bí -> Bírí / Bíag
  { id: 'e-diling-litung', from: 'diling', to: 'litung', d: 'M 760 164 L 760 196' },
  { id: 'e-litung-tuye',   from: 'litung', to: 'tuye',   d: 'M 760 240 L 760 272' },
  { id: 'e-tuye-yepe',     from: 'tuye', to: 'yepe',     d: 'M 760 316 L 760 348' },
  { id: 'e-yepe-pedong',         from: 'yepe', to: 'pedong',         d: 'M 760 392 L 760 430' },
  { id: 'e-pedong-supernatural', from: 'pedong', to: 'supernatural', d: 'M 760 484 L 760 502 Q 760 510 752 510 L 610 510 Q 602 510 602 518 L 602 532' },
  { id: 'e-pedong-doni',         from: 'pedong', to: 'doni',         d: 'M 760 484 L 760 532' },
  {
    id: 'e-pedong-several-descendant',
    from: 'pedong',
    to: 'several-descendant',
    d: 'M 760 484 L 760 510 L 833 510 Q 841 510 841 518 L 841 630 Q 841 638 849 638 L 856 638',
  },
  { id: 'e-pedong-dobi',   from: 'pedong', to: 'dobi',   d: 'M 828 458 L 880 458' },
  { id: 'e-dobi-bini',     from: 'dobi', to: 'bini',     d: 'M 935 479 L 935 500 Q 935 508 927 508 L 896 508 Q 888 508 888 516 L 888 538' },
  { id: 'e-dobi-biag',     from: 'dobi', to: 'biag',     d: 'M 935 479 L 935 500 Q 935 508 943 508 L 972 508 Q 980 508 980 516 L 980 538' },
]

const MOBILE_EDGES = [
  // Cosmic evolution snake
  { id: 'e-keyum-yumkang', from: 'keyum', to: 'yumkang', d: 'M 148 53 L 172 53' },
  { id: 'e-yumkang-kasi',  from: 'yumkang', to: 'kasi',  d: 'M 306 53 L 330 53' },
  { id: 'e-kasi-siang',    from: 'kasi', to: 'siang',    d: 'M 398 74 L 398 96' },
  { id: 'e-siang-abo',     from: 'siang', to: 'abo',     d: 'M 332 119 L 308 119' },
  { id: 'e-abo-bomuk',     from: 'abo', to: 'bomuk',     d: 'M 174 119 L 150 119' },
  { id: 'e-bomuk-mukseng', from: 'bomuk', to: 'mukseng', d: 'M 82 140 L 82 164' },
  { id: 'e-mukseng-sedi',  from: 'mukseng', to: 'sedi-melo', d: 'M 148 187 L 172 187' },

  // Se:dí — Me:lo branches
  { id: 'e-sedi-digir',  from: 'sedi-melo', to: 'digir',  d: 'M 236 213 L 236 226 Q 236 234 228 234 L 138 234 Q 130 234 130 242 L 130 254' },
  { id: 'e-sedi-diling', from: 'sedi-melo', to: 'diling', d: 'M 308 213 L 308 226 Q 308 234 316 234 L 358 234 Q 366 234 366 242 L 366 254' },

  // Celestial Order (left)
  { id: 'e-digir-isikong',   from: 'digir', to: 'isikong',   d: 'M 130 296 L 130 318' },
  { id: 'e-isikong-kongki',  from: 'isikong', to: 'kongki',  d: 'M 130 360 L 130 368 Q 130 374 124 374 L 56 374 Q 50 374 50 380 L 50 386' },
  { id: 'e-isikong-kojin',   from: 'isikong', to: 'kojin',   d: 'M 130 360 L 130 386' },
  { id: 'e-isikong-koimang', from: 'isikong', to: 'koimang', d: 'M 130 360 L 130 368 Q 130 374 136 374 L 206 374 Q 212 374 212 380 L 212 386' },
  { id: 'e-kojin-donyi',     from: 'kojin', to: 'donyi',     d: 'M 130 426 L 130 434 Q 130 440 124 440 L 74 440 Q 68 440 68 446 L 68 452' },

  // Dílíng -> Yépé (right, beside Celestial Order)
  { id: 'e-diling-litung', from: 'diling', to: 'litung', d: 'M 366 296 L 366 318' },
  { id: 'e-litung-tuye',   from: 'litung', to: 'tuye',   d: 'M 366 360 L 366 386' },
  { id: 'e-tuye-yepe',     from: 'tuye', to: 'yepe',     d: 'M 366 428 L 366 452' },

  // Pédong & Abotani Lineage
  { id: 'e-yepe-pedong',         from: 'yepe', to: 'pedong',         d: 'M 366 494 L 366 510 Q 366 518 358 518 L 229 518 Q 221 518 221 526 L 221 542' },
  { id: 'e-pedong-supernatural', from: 'pedong', to: 'supernatural', d: 'M 221 594 L 221 606 Q 221 612 215 612 L 81 612 Q 75 612 75 618 L 75 630' },
  { id: 'e-pedong-doni',         from: 'pedong', to: 'doni',         d: 'M 221 594 L 221 630' },
  {
    id: 'e-pedong-several-descendant',
    from: 'pedong',
    to: 'several-descendant',
    d: 'M 221 594 L 221 612 L 294 612 Q 300 612 300 618 L 300 726 Q 300 732 306 732 L 310 732',
  },
  { id: 'e-pedong-dobi',   from: 'pedong', to: 'dobi',   d: 'M 288 569 L 318 569' },
  { id: 'e-dobi-bini',     from: 'dobi', to: 'bini',     d: 'M 371 589 L 371 606 Q 371 612 365 612 L 342 612 Q 336 612 336 618 L 336 636' },
  { id: 'e-dobi-biag',     from: 'dobi', to: 'biag',     d: 'M 371 589 L 371 606 Q 371 612 377 612 L 400 612 Q 406 612 406 618 L 406 636' },
]

export default function MythologicalTree({ selectedId, onSelect }) {
  const { colors, isDarkMode } = useTheme()
  const [viewMode, setViewMode] = useState('tree') // 'tree' | 'list'
  const [focusLineage, setFocusLineage] = useState(true)
  const [fitToWidth, setFitToWidth] = useState(true)
  const [popover, setPopover] = useState(null) // { id, rect, pinned }
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 720px)').matches : false
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(max-width: 720px)')
    const onChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const canvasW = isMobile ? MOBILE_CANVAS_W : DESKTOP_CANVAS_W
  const canvasH = isMobile ? MOBILE_CANVAS_H : DESKTOP_CANVAS_H
  const nodeLayout = isMobile ? MOBILE_LAYOUT : DESKTOP_LAYOUT
  const edges = isMobile ? MOBILE_EDGES : DESKTOP_EDGES

  const highlightedSet = useMemo(() => {
    if (!selectedId || !focusLineage) return null
    const set = new Set([selectedId])
    getAncestors(selectedId, set)
    getDescendants(selectedId, set)
    return set
  }, [selectedId, focusLineage])

  const phasesOrder = ['primordial', 'creator', 'celestial', 'human']

  const getNodeStyle = (node) => {
    const pos = nodeLayout[node.id]
    const isSelected = selectedId === node.id
    const isInPath = !highlightedSet || highlightedSet.has(node.id)
    const isSpecial =
      node.id === 'sedi-melo' ||
      node.id === 'doni' ||
      node.id === 'pedong' ||
      node.id === 'yidum' ||
      node.id === 'donyi' ||
      node.id === 'polo'

    let bg = colors.bgSecondary
    let border = colors.border
    let textColor = colors.text
    let subColor = colors.textSecondary

    if (isSelected) {
      bg = colors.accentPrimary
      border = colors.accentPrimary
      textColor = isDarkMode ? colors.bg : '#ffffff'
      subColor = isDarkMode ? colors.bg : 'rgba(255,255,255,0.88)'
    } else if (isSpecial) {
      bg = colors.accentLight
      border = colors.borderHover
      textColor = colors.text
      subColor = colors.accentPrimary
    }

    return {
      position: 'absolute',
      left: `${pos.x}px`,
      top: `${pos.y}px`,
      width: `${pos.w}px`,
      height: `${pos.h}px`,
      borderRadius: node.id === 'diling' || node.id === 'doni' || node.id === 'bini' || node.id === 'biag' ? '10px' : '12px',
      border: `1.5px solid ${border}`,
      backgroundColor: bg,
      color: textColor,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4px 8px',
      cursor: 'pointer',
      fontFamily: 'inherit',
      textAlign: 'center',
      opacity: isInPath ? 1 : 0.45,
      boxShadow: isSelected
        ? `0 8px 22px ${colors.shadowColor}`
        : `0 2px 8px ${colors.shadowColor}`,
      transition: 'transform 0.2s ease, opacity 0.22s ease, background-color 0.2s ease, border-color 0.2s ease',
      zIndex: isSelected ? 4 : 2,
      subColor,
    }
  }

  return (
    <div style={{
      backgroundColor: colors.bgSecondary,
      border: `1px solid ${colors.border}`,
      borderRadius: '14px',
      overflow: 'hidden',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '10px 12px',
        borderBottom: `1px solid ${colors.border}`,
        backgroundColor: colors.bgTertiary,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {viewMode === 'tree' && (
            <>
              <button
                type="button"
                onClick={() => setFitToWidth((v) => !v)}
                className="pill-btn"
                aria-pressed={fitToWidth}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: `1px solid ${fitToWidth ? colors.accentPrimary : colors.border}`,
                  backgroundColor: fitToWidth ? colors.accentLight : colors.bgSecondary,
                  color: fitToWidth ? colors.accentPrimary : colors.textSecondary,
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {fitToWidth ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                {fitToWidth ? '100%' : 'Fit'}
              </button>

              <button
                type="button"
                onClick={() => setFocusLineage((v) => !v)}
                className="pill-btn"
                aria-pressed={focusLineage}
                style={{
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: `1px solid ${focusLineage ? colors.accentPrimary : colors.border}`,
                  backgroundColor: focusLineage ? colors.accentLight : colors.bgSecondary,
                  color: focusLineage ? colors.accentPrimary : colors.textSecondary,
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {focusLineage ? 'Focus: On' : 'Focus: Off'}
              </button>
            </>
          )}
        </div>

        <div
          role="group"
          aria-label="View mode"
          style={{
            display: 'inline-flex',
            padding: '3px',
            borderRadius: '9px',
            backgroundColor: colors.bg,
            border: `1px solid ${colors.border}`,
            gap: '2px',
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            aria-pressed={viewMode === 'tree'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: viewMode === 'tree' ? colors.accentPrimary : 'transparent',
              color: viewMode === 'tree' ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Network size={13} />
            Tree
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: viewMode === 'list' ? colors.accentPrimary : 'transparent',
              color: viewMode === 'list' ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <List size={13} />
            Stages
          </button>
        </div>
      </div>

      {viewMode === 'tree' ? (
        <div style={{
          padding: '12px 8px',
          backgroundColor: colors.bg,
        }}>
          <ScalableTreeFrame
            canvasWidth={canvasW}
            canvasHeight={canvasH}
            fitToWidth={fitToWidth}
            minScale={isMobile ? 0.55 : 0.36}
          >
            {/* Column labels */}
            <span style={{
              position: 'absolute',
              left: isMobile ? '16px' : '32px',
              top: isMobile ? '8px' : '6px',
              fontSize: '10px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.textTertiary,
            }}>
              Cosmic Evolution
            </span>
            <span style={{
              position: 'absolute',
              left: isMobile ? '16px' : '294px',
              top: isMobile ? '218px' : '82px',
              fontSize: '10px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.textTertiary,
            }}>
              Celestial Order
            </span>
            <span style={{
              position: 'absolute',
              left: isMobile ? '147px' : '688px',
              top: isMobile ? '712px' : '618px',
              width: isMobile ? '148px' : '144px',
              textAlign: 'center',
              fontSize: '10px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.textTertiary,
            }}>
              Human Lineage
            </span>

            {/* SVG Edges */}
            <svg
              width={canvasW}
              height={canvasH}
              viewBox={`0 0 ${canvasW} ${canvasH}`}
              aria-hidden="true"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
            >
              <defs>
                <marker
                  id="genealogy-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.textTertiary} />
                </marker>
                <marker
                  id="genealogy-arrow-active"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.accentPrimary} />
                </marker>
              </defs>

              {edges.map((edge) => {
                const isActiveEdge =
                  highlightedSet &&
                  highlightedSet.has(edge.from) &&
                  highlightedSet.has(edge.to)
                return (
                  <path
                    key={edge.id}
                    d={edge.d}
                    fill="none"
                    stroke={isActiveEdge ? colors.accentPrimary : colors.textTertiary}
                    strokeWidth={isActiveEdge ? 2.2 : 1.5}
                    strokeOpacity={highlightedSet && !isActiveEdge ? 0.3 : 0.78}
                    markerEnd={
                      isActiveEdge
                        ? 'url(#genealogy-arrow-active)'
                        : 'url(#genealogy-arrow)'
                    }
                    style={{ transition: 'stroke 0.2s ease, stroke-opacity 0.2s ease' }}
                  />
                )
              })}
              <path
                d={isMobile ? 'M 221 688 L 221 706' : 'M 760 594 L 760 612'}
                fill="none"
                stroke={colors.textTertiary}
                strokeWidth={1.5}
                strokeOpacity={0.78}
                strokeDasharray="3 3"
                markerEnd="url(#genealogy-arrow)"
              />
            </svg>

            {/* Plus separator between Do:nyi and Po:lo */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: isMobile ? '122px' : '358px',
                top: isMobile ? '472px' : '514px',
                width: isMobile ? '18px' : '22px',
                textAlign: 'center',
                fontSize: '16px',
                fontWeight: '800',
                color: colors.accentPrimary,
                zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              +
            </span>

            {/* Plus separator between Yi:dum Boté and Pédong */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: isMobile ? '136px' : '670px',
                top: isMobile ? '558px' : '446px',
                width: isMobile ? '18px' : '22px',
                textAlign: 'center',
                fontSize: '16px',
                fontWeight: '800',
                color: colors.accentPrimary,
                zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              +
            </span>

            {/* Interactive Nodes */}
            {MYTHOLOGICAL_NODES.map((node) => {
              const { subColor, ...btnStyle } = getNodeStyle(node)
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={(e) => {
                    if (popover?.pinned) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    setPopover({ id: node.id, rect, pinned: false })
                  }}
                  onMouseLeave={() => {
                    setPopover((prev) => (prev && !prev.pinned && prev.id === node.id ? null : prev))
                  }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    onSelect(node.id)
                    setPopover({ id: node.id, rect, pinned: true })
                  }}
                  aria-pressed={selectedId === node.id}
                  className="genealogy-node-btn"
                  style={btnStyle}
                >
                  <span style={{
                    fontSize: node.id === 'sedi-melo' || node.id === 'doni'
                      ? (isMobile ? '13.5px' : '14px')
                      : (isMobile ? '12.5px' : '13px'),
                    fontWeight: '700',
                    lineHeight: '1.2',
                    whiteSpace: node.id === 'several-descendant' ? 'normal' : 'nowrap',
                  }}>
                    {node.label}
                  </span>

                  {node.bracketLabel && (
                    <span style={{
                      fontSize: isMobile ? '10.5px' : '11px',
                      fontWeight: '600',
                      color: subColor,
                      lineHeight: '1.25',
                      marginTop: '2px',
                    }}>
                      {node.bracketLabel}
                    </span>
                  )}

                  {node.id === 'sedi-melo' && (
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '600',
                      color: subColor,
                      lineHeight: '1.2',
                      marginTop: '2px',
                    }}>
                      Earth (F) · Sky (M)
                    </span>
                  )}
                </button>
              )
            })}
          </ScalableTreeFrame>
        </div>
      ) : (
        /* Accessible Stage-by-Stage List View */
        <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '20px', backgroundColor: colors.bg }}>
          {phasesOrder.map((phaseKey) => {
            const meta = PHASE_META[phaseKey]
            const phaseNodes = MYTHOLOGICAL_NODES.filter((n) => n.phase === phaseKey)
            return (
              <div key={phaseKey}>
                <div style={{ marginBottom: '10px' }}>
                  <h3 style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '700', color: colors.accentPrimary, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                    {meta.label}
                  </h3>
                  <p style={{ margin: 0, fontSize: '12px', color: colors.textTertiary }}>
                    {meta.description}
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                  gap: '10px',
                }}>
                  {phaseNodes.map((node) => {
                    const isSelected = selectedId === node.id
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => onSelect(node.id)}
                        aria-pressed={isSelected}
                        className="card-interactive"
                        style={{
                          textAlign: 'left',
                          padding: '12px 14px',
                          borderRadius: '11px',
                          border: `1.5px solid ${isSelected ? colors.accentPrimary : colors.border}`,
                          backgroundColor: isSelected ? colors.accentLight : colors.bgSecondary,
                          color: colors.text,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '14px', fontWeight: '700', color: isSelected ? colors.accentPrimary : colors.text }}>
                            {node.label}
                          </span>
                          {node.bracketLabel && (
                            <span style={{ fontSize: '12px', fontWeight: '600', color: colors.accentPrimary }}>
                              {node.bracketLabel}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: colors.textTertiary }}>
                          {node.role}
                        </span>
                        <span style={{ fontSize: '12px', color: colors.textSecondary, lineHeight: '1.45' }}>
                          {node.summary}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <NodePopover
        node={popover ? MYTHOLOGICAL_NODE_MAP[popover.id] : null}
        eyebrow={popover && MYTHOLOGICAL_NODE_MAP[popover.id] ? PHASE_META[MYTHOLOGICAL_NODE_MAP[popover.id].phase]?.label : ''}
        body={
          popover
            ? popover.pinned
              ? MYTHOLOGICAL_NODE_MAP[popover.id]?.description
              : MYTHOLOGICAL_NODE_MAP[popover.id]?.summary
            : ''
        }
        nodeMap={MYTHOLOGICAL_NODE_MAP}
        anchorRect={popover?.rect}
        pinned={Boolean(popover?.pinned)}
        onSelectNode={onSelect}
        onClose={() => setPopover(null)}
      />
    </div>
  )
}
