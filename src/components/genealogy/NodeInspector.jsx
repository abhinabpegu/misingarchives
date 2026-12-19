import React from 'react'
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import {
  MYTHOLOGICAL_NODE_MAP,
  MYTHOLOGICAL_ORDER,
  PHASE_META,
} from '../../data/genealogy'

export default function NodeInspector({ selectedId, onSelect }) {
  const { colors, isDarkMode } = useTheme()
  const node = MYTHOLOGICAL_NODE_MAP[selectedId] || MYTHOLOGICAL_NODE_MAP['keyum']
  const currentIdx = MYTHOLOGICAL_ORDER.indexOf(node.id)
  const prevId = currentIdx > 0 ? MYTHOLOGICAL_ORDER[currentIdx - 1] : null
  const nextId = currentIdx < MYTHOLOGICAL_ORDER.length - 1 ? MYTHOLOGICAL_ORDER[currentIdx + 1] : null
  const phase = PHASE_META[node.phase]

  return (
    <div
      aria-live="polite"
      style={{
        backgroundColor: colors.bgSecondary,
        border: `1px solid ${colors.border}`,
        borderRadius: '14px',
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      {/* Top row: phase + step counter */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            fontSize: '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.9px',
            color: colors.accentPrimary,
            backgroundColor: colors.accentLight,
            padding: '4px 9px',
            borderRadius: '6px',
          }}>
            {phase?.label}
          </span>
          {node.role && (
            <span style={{
              fontSize: '11px',
              fontWeight: '700',
              color: colors.textSecondary,
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              padding: '4px 9px',
              borderRadius: '6px',
            }}>
              {node.role}
            </span>
          )}
          {node.gender && (
            <span style={{
              fontSize: '11px',
              fontWeight: '600',
              color: colors.textSecondary,
              padding: '3px 8px',
              borderRadius: '6px',
              border: `1px dashed ${colors.borderHover}`,
            }}>
              {node.gender}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: colors.textTertiary, marginRight: '4px' }}>
            {currentIdx + 1} / {MYTHOLOGICAL_ORDER.length}
          </span>
          <button
            type="button"
            disabled={!prevId}
            onClick={() => prevId && onSelect(prevId)}
            aria-label="Previous ancestor or stage"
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
            onClick={() => nextId && onSelect(nextId)}
            aria-label="Next ancestor or stage"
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

      {/* Node heading */}
      <div>
        <h2 style={{
          margin: 0,
          fontSize: '24px',
          fontWeight: '800',
          color: colors.text,
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: '8px',
        }}>
          <span>{node.label}</span>
          {node.bracketLabel && (
            <span style={{ fontSize: '18px', fontWeight: '700', color: colors.accentPrimary }}>
              {node.bracketLabel}
            </span>
          )}
        </h2>
        {node.altNames?.length > 0 && (
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: colors.textTertiary }}>
            Also written: {node.altNames.join(' · ')}
          </p>
        )}
      </div>

      {/* Explanation */}
      <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.7', color: colors.textSecondary }}>
        {node.description}
      </p>

      {/* Parent & Child connections */}
      {(node.parents.length > 0 || node.children.length > 0) && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          paddingTop: '12px',
          borderTop: `1px solid ${colors.border}`,
        }}>
          {node.parents.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: colors.textTertiary,
              }}>
                <ArrowUpRight size={13} />
                From
              </span>
              {node.parents.map((pid) => {
                const parent = MYTHOLOGICAL_NODE_MAP[pid]
                if (!parent) return null
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onSelect(pid)}
                    className="pill-btn"
                    style={{
                      padding: '5px 11px',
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
                    {parent.label}{parent.bracketLabel ? ` ${parent.bracketLabel}` : ''}
                  </button>
                )
              })}
            </div>
          )}

          {node.children.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: colors.textTertiary,
              }}>
                <ArrowDownRight size={13} />
                Leads to
              </span>
              {node.children.map((cid) => {
                const child = MYTHOLOGICAL_NODE_MAP[cid]
                if (!child) return null
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onSelect(cid)}
                    className="pill-btn"
                    style={{
                      padding: '5px 11px',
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
                    {child.label}{child.bracketLabel ? ` ${child.bracketLabel}` : ''}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
