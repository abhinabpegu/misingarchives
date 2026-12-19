import React, { useMemo, useState } from 'react'
import { Network, List, Maximize2, Minimize2 } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import ScalableTreeFrame from './ScalableTreeFrame'
import {
  MYTHOLOGICAL_NODES,
  PHASE_META,
  getAncestors,
  getDescendants,
} from '../../data/genealogy'

const CANVAS_W = 1044
const CANVAS_H = 648

const NODE_LAYOUT = {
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
  yidum:       { x: 534, y: 432, w: 136, h: 52 },
  pedong:      { x: 692, y: 432, w: 136, h: 52 },
  doni:        { x: 688, y: 534, w: 144, h: 60 },
  dobi:        { x: 882, y: 437, w: 106, h: 42 },
  bini:        { x: 850, y: 540, w: 76,  h: 42 },
  biag:        { x: 942, y: 540, w: 76,  h: 42 },
}

const EDGES = [
  // Column 1: Primordial evolution
  { id: 'e-keyum-yumkang', from: 'keyum', to: 'yumkang', d: 'M 100 80 L 100 110' },
  { id: 'e-yumkang-kasi',  from: 'yumkang', to: 'kasi',  d: 'M 100 154 L 100 184' },
  { id: 'e-kasi-siang',    from: 'kasi', to: 'siang',    d: 'M 100 228 L 100 258' },
  { id: 'e-siang-abo',     from: 'siang', to: 'abo',     d: 'M 100 302 L 100 332' },
  { id: 'e-abo-bomuk',     from: 'abo', to: 'bomuk',     d: 'M 100 376 L 100 406' },
  { id: 'e-bomuk-mukseng', from: 'bomuk', to: 'mukseng', d: 'M 100 450 L 100 480' },

  // Sweeping transition from Mukseng up to Se:dí — Me:lo (as in sketch)
  {
    id: 'e-mukseng-sedi',
    from: 'mukseng',
    to: 'sedi-melo',
    d: 'M 100 524 L 100 552 Q 100 568 118 568 L 188 568 Q 204 568 204 550 L 204 28 Q 204 12 222 12 L 742 12 Q 760 12 760 26',
  },

  // Se:dí — Me:lo branches
  {
    id: 'e-sedi-digir',
    from: 'sedi-melo',
    to: 'digir',
    d: 'M 704 80 C 704 102, 372 90, 372 120',
  },
  {
    id: 'e-sedi-diling',
    from: 'sedi-melo',
    to: 'diling',
    d: 'M 760 80 L 760 120',
  },

  // Middle branch: Dígír -> Írkong -> Kongki / Ko:mang / Ko:jin -> Do:nyi + Po:lo
  { id: 'e-digir-isikong',   from: 'digir', to: 'isikong',   d: 'M 372 164 L 372 200' },
  { id: 'e-isikong-kongki',  from: 'isikong', to: 'kongki',  d: 'M 358 244 C 358 270, 341 272, 341 296' },
  { id: 'e-isikong-koimang', from: 'isikong', to: 'koimang', d: 'M 396 244 C 396 270, 455 270, 455 296' },
  {
    id: 'e-isikong-kojin',
    from: 'isikong',
    to: 'kojin',
    d: 'M 326 244 C 254 252, 250 374, 344 396',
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
  { id: 'e-yepe-pedong',   from: 'yepe', to: 'pedong',   d: 'M 760 392 L 760 430' },
  { id: 'e-pedong-doni',   from: 'pedong', to: 'doni',   d: 'M 760 484 L 760 532' },
  { id: 'e-pedong-dobi',   from: 'pedong', to: 'dobi',   d: 'M 828 458 L 880 458' },
  { id: 'e-dobi-bini',     from: 'dobi', to: 'bini',     d: 'M 920 479 C 920 510, 888 508, 888 538' },
  { id: 'e-dobi-biag',     from: 'dobi', to: 'biag',     d: 'M 950 479 C 950 510, 980 508, 980 538' },
]

export default function MythologicalTree({ selectedId, onSelect }) {
  const { colors, isDarkMode } = useTheme()
  const [viewMode, setViewMode] = useState('tree') // 'tree' | 'list'
  const [focusLineage, setFocusLineage] = useState(true)
  const [fitToWidth, setFitToWidth] = useState(true)

  const highlightedSet = useMemo(() => {
    if (!selectedId || !focusLineage) return null
    const set = new Set([selectedId])
    getAncestors(selectedId, set)
    getDescendants(selectedId, set)
    return set
  }, [selectedId, focusLineage])

  const phasesOrder = ['primordial', 'creator', 'celestial', 'human']

  const getNodeStyle = (node) => {
    const pos = NODE_LAYOUT[node.id]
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
            canvasWidth={CANVAS_W}
            canvasHeight={CANVAS_H}
            fitToWidth={fitToWidth}
            minScale={0.36}
          >
            {/* Column labels */}
            <span style={{
              position: 'absolute',
              left: '32px',
              top: '6px',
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
              left: '294px',
              top: '94px',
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
              left: '688px',
              top: '618px',
              width: '144px',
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
              width={CANVAS_W}
              height={CANVAS_H}
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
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

              {EDGES.map((edge) => {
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
                d="M 760 594 L 760 612"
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
                left: '358px',
                top: '514px',
                width: '22px',
                textAlign: 'center',
                fontSize: '18px',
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
                left: '670px',
                top: '446px',
                width: '22px',
                textAlign: 'center',
                fontSize: '18px',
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
                  onClick={() => onSelect(node.id)}
                  aria-pressed={selectedId === node.id}
                  className="genealogy-node-btn"
                  style={btnStyle}
                >
                  <span style={{
                    fontSize: node.id === 'sedi-melo' || node.id === 'doni' ? '14px' : '13px',
                    fontWeight: '700',
                    lineHeight: '1.2',
                    whiteSpace: 'nowrap',
                  }}>
                    {node.label}
                  </span>

                  {node.bracketLabel && (
                    <span style={{
                      fontSize: '11px',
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
    </div>
  )
}
