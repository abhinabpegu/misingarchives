import React, { useMemo, useState } from 'react'
import { Network, List, Maximize2, Minimize2, ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import ScalableTreeFrame from './ScalableTreeFrame'
import NodePopover from './NodePopover'
import {
  KUMBANG_NODES,
  KUMBANG_NODE_MAP,
  KUMBANG_ORDER,
  getGraphAncestors,
  getGraphDescendants,
} from '../../data/genealogy'

const PART1_W = 920
const PART1_H = 1116

const PART1_LAYOUT = {
  doni:           { x: 404, y: 20,  w: 112, h: 42 },
  nibo:           { x: 414, y: 80,  w: 92,  h: 36 },
  'bomi-top':     { x: 414, y: 134, w: 92,  h: 36 },
  minyong:        { x: 406, y: 188, w: 108, h: 36 },
  nyobo:          { x: 412, y: 242, w: 96,  h: 36 },

  bori:           { x: 74,  y: 320, w: 86,  h: 36 },
  bokar:          { x: 176, y: 320, w: 88,  h: 36 },
  bogen:          { x: 280, y: 320, w: 90,  h: 36 },
  bokung:         { x: 406, y: 318, w: 108, h: 40 },
  botung:         { x: 544, y: 320, w: 92,  h: 36 },
  'bomi-nyobo':   { x: 652, y: 320, w: 88,  h: 36 },
  bonung:         { x: 756, y: 320, w: 94,  h: 36 },

  kuri:           { x: 344, y: 394, w: 90,  h: 36 },
  kuming:         { x: 492, y: 394, w: 100, h: 36 },

  mibang:         { x: 368, y: 468, w: 98,  h: 36 },
  mije:           { x: 496, y: 468, w: 92,  h: 36 },
  mingkeng:       { x: 616, y: 468, w: 112, h: 36 },

  baling:         { x: 298, y: 540, w: 96,  h: 36 },
  'bate-baling':  { x: 444, y: 540, w: 92,  h: 36 },

  lingu:          { x: 298, y: 604, w: 96,  h: 36 },

  nguri:          { x: 230, y: 676, w: 92,  h: 36 },
  ngudong:        { x: 382, y: 676, w: 104, h: 36 },

  riji:           { x: 104, y: 752, w: 84,  h: 36 },
  rikom:          { x: 214, y: 752, w: 92,  h: 36 },
  rite:           { x: 330, y: 752, w: 84,  h: 36 },
  'ripang-nguri': { x: 544, y: 752, w: 98,  h: 36 },

  pangkir:        { x: 386, y: 828, w: 96,  h: 36 },
  pame:           { x: 496, y: 828, w: 92,  h: 36 },
  pamin:          { x: 602, y: 828, w: 92,  h: 36 },
  papun:          { x: 708, y: 828, w: 94,  h: 36 },

  jilong:         { x: 100, y: 828, w: 92,  h: 36 },
  lori:           { x: 102, y: 896, w: 88,  h: 36 },

  rikum:          { x: 244, y: 972, w: 94,  h: 36 },
  'ripang-lori':  { x: 462, y: 972, w: 98,  h: 36 },
  ringgang:       { x: 724, y: 972, w: 110, h: 36 },

  kumbang:        { x: 100, y: 1048, w: 128, h: 42 },
  padun:          { x: 364, y: 1050, w: 90,  h: 36 },
  palong:         { x: 468, y: 1050, w: 90,  h: 36 },
  pakam:          { x: 572, y: 1050, w: 90,  h: 36 },
  gami:           { x: 694, y: 1050, w: 84,  h: 36 },
  gamang:         { x: 794, y: 1050, w: 96,  h: 36 },
}

function busBranches(parentX, parentBottomY, busY, childCenters, childTopY, fromId) {
  return childCenters.map(([toId, cx]) => ({
    id: `e-${fromId}-${toId}`,
    from: fromId,
    to: toId,
    d:
      Math.abs(parentX - cx) < 1
        ? `M ${parentX} ${parentBottomY} L ${cx} ${childTopY}`
        : `M ${parentX} ${parentBottomY} L ${parentX} ${busY} L ${cx} ${busY} L ${cx} ${childTopY}`,
  }))
}

const PART1_EDGES = [
  { id: 'e-doni-nibo', from: 'doni', to: 'nibo', d: 'M 460 62 L 460 78' },
  { id: 'e-nibo-bomitop', from: 'nibo', to: 'bomi-top', d: 'M 460 116 L 460 132' },
  { id: 'e-bomitop-minyong', from: 'bomi-top', to: 'minyong', d: 'M 460 170 L 460 186' },
  { id: 'e-minyong-nyobo', from: 'minyong', to: 'nyobo', d: 'M 460 224 L 460 240' },

  ...busBranches(460, 278, 298, [
    ['bori', 117],
    ['bokar', 220],
    ['bogen', 325],
    ['bokung', 460],
    ['botung', 590],
    ['bomi-nyobo', 696],
    ['bonung', 803],
  ], 318, 'nyobo'),

  ...busBranches(460, 358, 376, [
    ['kuri', 389],
    ['kuming', 542],
  ], 392, 'bokung'),

  ...busBranches(542, 430, 448, [
    ['mibang', 417],
    ['mije', 542],
    ['mingkeng', 672],
  ], 466, 'kuming'),

  ...busBranches(417, 504, 522, [
    ['baling', 346],
    ['bate-baling', 490],
  ], 538, 'mibang'),

  { id: 'e-baling-lingu', from: 'baling', to: 'lingu', d: 'M 346 576 L 346 602' },

  ...busBranches(346, 640, 658, [
    ['nguri', 276],
    ['ngudong', 434],
  ], 674, 'lingu'),

  ...busBranches(276, 712, 732, [
    ['riji', 146],
    ['rikom', 260],
    ['rite', 372],
    ['ripang-nguri', 593],
  ], 750, 'nguri'),

  ...busBranches(593, 788, 808, [
    ['pangkir', 434],
    ['pame', 542],
    ['pamin', 648],
    ['papun', 755],
  ], 826, 'ripang-nguri'),

  { id: 'e-riji-jilong', from: 'riji', to: 'jilong', d: 'M 146 788 L 146 826' },
  { id: 'e-jilong-lori', from: 'jilong', to: 'lori', d: 'M 146 864 L 146 894' },

  // Lo:ri branches rightward to Ri:kum, Ri:pang, and Ringgang
  ...[
    ['rikum', 291],
    ['ripang-lori', 511],
    ['ringgang', 779],
  ].map(([toId, cx]) => ({
    id: `e-lori-${toId}`,
    from: 'lori',
    to: toId,
    d: `M 190 914 L 291 914 L 291 950 L ${cx} 950 L ${cx} 970`,
  })),

  { id: 'e-rikum-kumbang', from: 'rikum', to: 'kumbang', d: 'M 291 1008 L 291 1028 L 164 1028 L 164 1046' },

  ...busBranches(511, 1008, 1028, [
    ['padun', 409],
    ['palong', 513],
    ['pakam', 617],
  ], 1048, 'ripang-lori'),

  ...busBranches(779, 1008, 1028, [
    ['gami', 736],
    ['gamang', 842],
  ], 1048, 'ringgang'),
]

const PART2_W = 360
const PART2_H = 516

const PART2_LAYOUT = {
  kumbang:          { x: 116, y: 18,  w: 128, h: 40 },
  'bate-kumbang':   { x: 132, y: 80,  w: 96,  h: 36 },
  tesor:            { x: 132, y: 138, w: 96,  h: 36 },
  sorogang:         { x: 124, y: 196, w: 112, h: 36 },
  gatong:           { x: 128, y: 254, w: 104, h: 36 },
  toling:           { x: 130, y: 312, w: 100, h: 36 },
  lilo:             { x: 132, y: 370, w: 96,  h: 36 },
  loki:             { x: 66,  y: 446, w: 94,  h: 36 },
  loling:           { x: 200, y: 446, w: 96,  h: 36 },
}

const PART2_EDGES = [
  { id: 'p2-1', from: 'kumbang', to: 'bate-kumbang', d: 'M 180 58 L 180 78' },
  { id: 'p2-2', from: 'bate-kumbang', to: 'tesor', d: 'M 180 116 L 180 136' },
  { id: 'p2-3', from: 'tesor', to: 'sorogang', d: 'M 180 174 L 180 194' },
  { id: 'p2-4', from: 'sorogang', to: 'gatong', d: 'M 180 232 L 180 252' },
  { id: 'p2-5', from: 'gatong', to: 'toling', d: 'M 180 290 L 180 310' },
  { id: 'p2-6', from: 'toling', to: 'lilo', d: 'M 180 348 L 180 368' },
  ...busBranches(180, 406, 426, [
    ['loki', 113],
    ['loling', 248],
  ], 444, 'lilo'),
]

export default function KumbangTree() {
  const { colors, isDarkMode } = useTheme()
  const [selectedId, setSelectedId] = useState('kumbang')
  const [viewMode, setViewMode] = useState('tree') // 'tree' | 'list'
  const [focusLineage, setFocusLineage] = useState(true)
  const [fitToWidth, setFitToWidth] = useState(true)
  const [popover, setPopover] = useState(null) // { id, rect, pinned }

  const activeNode = KUMBANG_NODE_MAP[selectedId] || KUMBANG_NODE_MAP['kumbang']
  const currentIdx = KUMBANG_ORDER.indexOf(activeNode.id)
  const prevId = currentIdx > 0 ? KUMBANG_ORDER[currentIdx - 1] : null
  const nextId = currentIdx < KUMBANG_ORDER.length - 1 ? KUMBANG_ORDER[currentIdx + 1] : null

  const highlightedSet = useMemo(() => {
    if (!selectedId || !focusLineage) return null
    const set = new Set([selectedId])
    getGraphAncestors(KUMBANG_NODE_MAP, selectedId, set)
    getGraphDescendants(KUMBANG_NODE_MAP, selectedId, set)
    return set
  }, [selectedId, focusLineage])

  const renderNodeButton = (nodeId, layoutMap) => {
    const node = KUMBANG_NODE_MAP[nodeId]
    const pos = layoutMap[nodeId]
    if (!node || !pos) return null

    const isSelected = selectedId === nodeId
    const isInPath = !highlightedSet || highlightedSet.has(nodeId)
    const isFocal = nodeId === 'kumbang' || nodeId === 'doni' || nodeId === 'bokung'

    let bg = colors.bgSecondary
    let border = colors.border
    let textColor = colors.text

    if (isSelected) {
      bg = colors.accentPrimary
      border = colors.accentPrimary
      textColor = isDarkMode ? colors.bg : '#ffffff'
    } else if (isFocal) {
      bg = colors.accentLight
      border = colors.borderHover
    }

    return (
      <button
        key={`${nodeId}-${pos.x}-${pos.y}`}
        type="button"
        onMouseEnter={(e) => {
          if (popover?.pinned) return
          const rect = e.currentTarget.getBoundingClientRect()
          setPopover({ id: nodeId, rect, pinned: false })
        }}
        onMouseLeave={() => {
          setPopover((prev) => (prev && !prev.pinned && prev.id === nodeId ? null : prev))
        }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setSelectedId(nodeId)
          setPopover({ id: nodeId, rect, pinned: true })
        }}
        aria-pressed={isSelected}
        className="genealogy-node-btn"
        style={{
          position: 'absolute',
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: `${pos.w}px`,
          height: `${pos.h}px`,
          borderRadius: nodeId === 'bokung' ? '999px' : '10px',
          border: `1.5px solid ${border}`,
          backgroundColor: bg,
          color: textColor,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2px 6px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: nodeId === 'kumbang' ? '14px' : '13px',
          fontWeight: isFocal || isSelected ? '700' : '600',
          opacity: isInPath ? 1 : 0.42,
          boxShadow: isSelected
            ? `0 8px 20px ${colors.shadowColor}`
            : `0 2px 6px ${colors.shadowColor}`,
          transition: 'transform 0.2s ease, opacity 0.2s ease, background-color 0.2s ease',
          zIndex: isSelected ? 4 : 2,
        }}
      >
        <span style={{ lineHeight: '1.15', whiteSpace: 'nowrap' }}>{node.label}</span>
        {node.bracketLabel && (
          <span style={{
            fontSize: '10px',
            fontWeight: '600',
            color: isSelected ? (isDarkMode ? colors.bg : 'rgba(255,255,255,0.88)') : colors.accentPrimary,
            lineHeight: '1.15',
          }}>
            {node.bracketLabel}
          </span>
        )}
      </button>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Inspector Card */}
      <div
        aria-live="polite"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '14px',
          padding: '18px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.9px',
              color: colors.accentPrimary,
              backgroundColor: colors.accentLight,
              padding: '4px 9px',
              borderRadius: '6px',
            }}>
              {activeNode.section === 'ancestry' ? 'Do:ni to Kumbang' : 'Kumbang & Descendants'}
            </span>
            <span style={{
              fontSize: '11px',
              fontWeight: '700',
              color: colors.textSecondary,
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              padding: '4px 9px',
              borderRadius: '6px',
            }}>
              {activeNode.role}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: colors.textTertiary, marginRight: '4px' }}>
              {currentIdx + 1} / {KUMBANG_ORDER.length}
            </span>
            <button
              type="button"
              disabled={!prevId}
              onClick={() => prevId && setSelectedId(prevId)}
              aria-label="Previous ancestor"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bg,
                color: prevId ? colors.text : colors.textTertiary,
                cursor: prevId ? 'pointer' : 'not-allowed',
                opacity: prevId ? 1 : 0.45,
              }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              disabled={!nextId}
              onClick={() => nextId && setSelectedId(nextId)}
              aria-label="Next descendant"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bg,
                color: nextId ? colors.text : colors.textTertiary,
                cursor: nextId ? 'pointer' : 'not-allowed',
                opacity: nextId ? 1 : 0.45,
              }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <h3 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: colors.text }}>
          {activeNode.label}{' '}
          {activeNode.bracketLabel && (
            <span style={{ fontSize: '16px', fontWeight: '700', color: colors.accentPrimary }}>
              {activeNode.bracketLabel}
            </span>
          )}
        </h3>

        <p style={{ margin: 0, fontSize: '14px', color: colors.textSecondary, lineHeight: '1.65' }}>
          {activeNode.note}
        </p>

        {(activeNode.parents.length > 0 || activeNode.children.length > 0) && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            paddingTop: '10px',
            borderTop: `1px solid ${colors.border}`,
          }}>
            {activeNode.parents.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', color: colors.textTertiary }}>
                  <ArrowUpRight size={13} /> From
                </span>
                {activeNode.parents.map((pid) => {
                  const p = KUMBANG_NODE_MAP[pid]
                  if (!p) return null
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSelectedId(pid)}
                      className="pill-btn"
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.bg,
                        color: colors.text,
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {p.label}
                    </button>
                  )
                })}
              </div>
            )}

            {activeNode.children.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', color: colors.textTertiary }}>
                  <ArrowDownRight size={13} /> Leads to
                </span>
                {activeNode.children.map((cid) => {
                  const c = KUMBANG_NODE_MAP[cid]
                  if (!c) return null
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setSelectedId(cid)}
                      className="pill-btn"
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: `1px solid ${colors.accentPrimary}`,
                        backgroundColor: colors.accentPrimary,
                        color: isDarkMode ? colors.bg : '#fff',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {c.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tree / List Container */}
      <div style={{
        backgroundColor: colors.bgSecondary,
        border: `1px solid ${colors.border}`,
        borderRadius: '14px',
        overflow: 'hidden',
      }}>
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
          <div style={{ backgroundColor: colors.bg, padding: '14px 8px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Part I: Do:ni -> Kumbang */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: colors.accentPrimary, marginBottom: '10px', paddingLeft: '6px' }}>
                Part I · Ancestry from Do:ni (Abotani) to Kumbang
              </div>
              <ScalableTreeFrame canvasWidth={PART1_W} canvasHeight={PART1_H} fitToWidth={fitToWidth} minScale={0.34}>
                  <svg
                    width={PART1_W}
                    height={PART1_H}
                    viewBox={`0 0 ${PART1_W} ${PART1_H}`}
                    aria-hidden="true"
                    style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
                  >
                    <defs>
                      <marker id="kumbang-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.textTertiary} />
                      </marker>
                      <marker id="kumbang-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.accentPrimary} />
                      </marker>
                    </defs>

                    {PART1_EDGES.map((edge) => {
                      const active = highlightedSet && highlightedSet.has(edge.from) && highlightedSet.has(edge.to)
                      return (
                        <path
                          key={edge.id}
                          d={edge.d}
                          fill="none"
                          stroke={active ? colors.accentPrimary : colors.textTertiary}
                          strokeWidth={active ? 2.1 : 1.4}
                          strokeOpacity={highlightedSet && !active ? 0.28 : 0.78}
                          markerEnd={active ? 'url(#kumbang-arrow-active)' : 'url(#kumbang-arrow)'}
                        />
                      )
                    })}

                    {/* Dashed callout arrow from Bokung to Lokung note */}
                    <path
                      d="M 514 334 C 542 334, 540 264, 574 264"
                      fill="none"
                      stroke={colors.accentPrimary}
                      strokeWidth="1.4"
                      strokeDasharray="4 3"
                      markerEnd="url(#kumbang-arrow-active)"
                    />
                  </svg>

                  {/* Annotation note for Bokung ("Lokung") */}
                  <div style={{
                    position: 'absolute',
                    left: '578px',
                    top: '238px',
                    width: '220px',
                    padding: '8px 11px',
                    borderRadius: '10px',
                    border: `1px dashed ${colors.borderHover}`,
                    backgroundColor: colors.bgSecondary,
                    fontSize: '11px',
                    lineHeight: '1.45',
                    color: colors.textSecondary,
                    zIndex: 2,
                  }}>
                    In some traditions also known as <strong style={{ color: colors.text }}>"Lokung"</strong>
                  </div>

                  {Object.keys(PART1_LAYOUT).map((id) => renderNodeButton(id, PART1_LAYOUT))}
              </ScalableTreeFrame>
            </div>

            {/* Part II: Kumbang -> Descendants */}
            <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: '18px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: colors.accentPrimary, marginBottom: '10px', paddingLeft: '6px' }}>
                Part II · Descendants of Kumbang
              </div>
              <div style={{ containerType: 'inline-size' }}>
                <style>{`
                  .kumbang-side-row { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; align-items: center; gap: 12px; }
                  @container (min-width: 680px) { .kumbang-side-row { grid-template-columns: minmax(0, 1fr) minmax(0, 364px) minmax(0, 1fr); } }
                `}</style>
                <div className="kumbang-side-row">
                  <div style={{ width: '100%', maxWidth: '240px', boxSizing: 'border-box', textAlign: 'left', padding: '14px 16px', borderRadius: '10px', border: `1.5px solid ${colors.border}`, boxShadow: `0 2px 6px ${colors.shadowColor}`, backgroundColor: colors.bgSecondary, fontSize: '13.5px', lineHeight: '1.6', color: colors.text }}>
                    Kumbang clan members belong to Bomi Gu:mín
                  </div>
                  <div style={{ width: '100%', minWidth: 0 }}>
              <ScalableTreeFrame canvasWidth={PART2_W} canvasHeight={PART2_H} fitToWidth={fitToWidth} minScale={0.75}>
                  <svg
                    width={PART2_W}
                    height={PART2_H}
                    viewBox={`0 0 ${PART2_W} ${PART2_H}`}
                    aria-hidden="true"
                    style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
                  >
                    <defs>
                      <marker id="kumbang2-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.textTertiary} />
                      </marker>
                      <marker id="kumbang2-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={colors.accentPrimary} />
                      </marker>
                    </defs>
                    {PART2_EDGES.map((edge) => {
                      const active = highlightedSet && highlightedSet.has(edge.from) && highlightedSet.has(edge.to)
                      return (
                        <path
                          key={edge.id}
                          d={edge.d}
                          fill="none"
                          stroke={active ? colors.accentPrimary : colors.textTertiary}
                          strokeWidth={active ? 2.1 : 1.4}
                          strokeOpacity={highlightedSet && !active ? 0.28 : 0.78}
                          markerEnd={active ? 'url(#kumbang2-arrow-active)' : 'url(#kumbang2-arrow)'}
                        />
                      )
                    })}
                  </svg>
                  {Object.keys(PART2_LAYOUT).map((id) => renderNodeButton(id, PART2_LAYOUT))}
              </ScalableTreeFrame>
                  </div>
                  <div style={{ width: '100%', maxWidth: '240px', boxSizing: 'border-box', textAlign: 'left', padding: '14px 16px', borderRadius: '10px', border: `1.5px solid ${colors.border}`, boxShadow: `0 2px 6px ${colors.shadowColor}`, backgroundColor: colors.bgSecondary, fontSize: '13.5px', lineHeight: '1.6', color: colors.text }}>
                    <h4 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: colors.accentPrimary }}>Clan Story</h4>
                    Loki and Lolíng were the ancestors through whom the Kumbang clan first established its presence in Assam, laying the foundation for the clan's population in the region.
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Stages List View */
          <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '20px', backgroundColor: colors.bg }}>
            {[
              { key: 'ancestry', title: 'Part I · Do:ni (Abotani) to Kumbang' },
              { key: 'descendants', title: 'Part II · Kumbang & Descendants' },
            ].map((group) => (
              <div key={group.key}>
                <h4 style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.9px', color: colors.accentPrimary }}>
                  {group.title}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '10px' }}>
                  {KUMBANG_NODES.filter((n) => n.section === group.key).map((node) => {
                    const isSelected = selectedId === node.id
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedId(node.id)}
                        className="card-interactive"
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: `1.5px solid ${isSelected ? colors.accentPrimary : colors.border}`,
                          backgroundColor: isSelected ? colors.accentLight : colors.bgSecondary,
                          color: colors.text,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <div style={{ fontSize: '14px', fontWeight: '700', color: isSelected ? colors.accentPrimary : colors.text }}>
                          {node.label} {node.bracketLabel || ''}
                        </div>
                        <div style={{ fontSize: '11px', color: colors.textTertiary, marginTop: '2px' }}>{node.role}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <NodePopover
        node={popover ? KUMBANG_NODE_MAP[popover.id] : null}
        eyebrow={
          popover && KUMBANG_NODE_MAP[popover.id]
            ? KUMBANG_NODE_MAP[popover.id].section === 'ancestry'
              ? 'Do:ni to Kumbang'
              : 'Kumbang & Descendants'
            : ''
        }
        body={popover ? KUMBANG_NODE_MAP[popover.id]?.note : ''}
        nodeMap={KUMBANG_NODE_MAP}
        anchorRect={popover?.rect}
        pinned={Boolean(popover?.pinned)}
        onSelectNode={setSelectedId}
        onClose={() => setPopover(null)}
      />
    </div>
  )
}
