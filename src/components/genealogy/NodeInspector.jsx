import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Info, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import {
  MYTHOLOGICAL_NODE_MAP,
  MYTHOLOGICAL_ORDER,
  PHASE_META,
} from '../../data/genealogy'
import InfoModal from './InfoModal'

export default function NodeInspector({ selectedId, onSelect }) {
  const { colors, isDarkMode } = useTheme()
  const [infoOpen, setInfoOpen] = useState(false)

  const node = MYTHOLOGICAL_NODE_MAP[selectedId] || MYTHOLOGICAL_NODE_MAP['keyum']
  const currentIdx = MYTHOLOGICAL_ORDER.indexOf(node.id)
  const prevId = currentIdx > 0 ? MYTHOLOGICAL_ORDER[currentIdx - 1] : null
  const nextId = currentIdx < MYTHOLOGICAL_ORDER.length - 1 ? MYTHOLOGICAL_ORDER[currentIdx + 1] : null
  const phase = PHASE_META[node.phase]

  return (
    <>
      <div
        aria-live="polite"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '14px',
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {/* Compact single-row header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '2px' }}>
              <span style={{
                fontSize: '10px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: colors.accentPrimary,
              }}>
                {phase?.label}
              </span>
              {node.role && (
                <span style={{ fontSize: '11px', color: colors.textTertiary }}>
                  · {node.role}
                </span>
              )}
            </div>
            <h2 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: '800',
              color: colors.text,
              display: 'flex',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              gap: '6px',
              lineHeight: '1.25',
            }}>
              <span>{node.label}</span>
              {node.bracketLabel && (
                <span style={{ fontSize: '14px', fontWeight: '700', color: colors.accentPrimary }}>
                  {node.bracketLabel}
                </span>
              )}
            </h2>
          </div>

          {/* Info + Prev/Next controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label={`More info about ${node.label}`}
              className="pill-btn genealogy-mobile-only"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                height: '30px',
                padding: '0 10px',
                borderRadius: '999px',
                border: `1px solid ${colors.borderHover}`,
                backgroundColor: colors.accentLight,
                color: colors.accentPrimary,
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Info size={13} />
              <span>Info</span>
            </button>

            <button
              type="button"
              disabled={!prevId}
              onClick={() => prevId && onSelect(prevId)}
              aria-label="Previous"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '30px',
                height: '30px',
                borderRadius: '999px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bg,
                color: prevId ? colors.text : colors.textTertiary,
                cursor: prevId ? 'pointer' : 'not-allowed',
                opacity: prevId ? 1 : 0.4,
              }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              disabled={!nextId}
              onClick={() => nextId && onSelect(nextId)}
              aria-label="Next"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '30px',
                height: '30px',
                borderRadius: '999px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bg,
                color: nextId ? colors.text : colors.textTertiary,
                cursor: nextId ? 'pointer' : 'not-allowed',
                opacity: nextId ? 1 : 0.4,
              }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Short summary on mobile, full details on desktop */}
        <p className="genealogy-mobile-only" style={{ margin: 0, fontSize: '13px', lineHeight: '1.5', color: colors.textSecondary }}>
          {node.summary}
        </p>

        <div className="genealogy-desktop-flex" style={{ flexDirection: 'column', gap: '12px' }}>
          {(node.gender || node.altNames?.length > 0) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {node.gender && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: colors.textSecondary,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  border: `1px dashed ${colors.borderHover}`,
                }}>
                  {node.gender}
                </span>
              )}
              {node.altNames?.length > 0 && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: colors.textTertiary,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  backgroundColor: colors.bg,
                  border: `1px solid ${colors.border}`,
                }}>
                  Also written: {node.altNames.join(' · ')}
                </span>
              )}
            </div>
          )}

          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.7', color: colors.textSecondary }}>
            {node.description}
          </p>

          {(node.parents.length > 0 || node.children.length > 0) && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '10px',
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
                    <ArrowUpRight size={13} /> From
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
                    <ArrowDownRight size={13} /> Leads to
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
      </div>

      {/* Full Details Modal */}
      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={`${node.label}${node.bracketLabel ? ` ${node.bracketLabel}` : ''}`}
        subtitle={`${phase?.label}${node.role ? ` · ${node.role}` : ''} · ${currentIdx + 1} / ${MYTHOLOGICAL_ORDER.length}`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {(node.gender || node.altNames?.length > 0) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {node.gender && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: colors.textSecondary,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  border: `1px dashed ${colors.borderHover}`,
                }}>
                  {node.gender}
                </span>
              )}
              {node.altNames?.length > 0 && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: colors.textTertiary,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  backgroundColor: colors.bg,
                  border: `1px solid ${colors.border}`,
                }}>
                  Also: {node.altNames.join(' · ')}
                </span>
              )}
            </div>
          )}

          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.7', color: colors.textSecondary }}>
            {node.description}
          </p>

          {(node.parents.length > 0 || node.children.length > 0) && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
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
                    <ArrowUpRight size={13} /> From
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
                    <ArrowDownRight size={13} /> Leads to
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
      </InfoModal>
    </>
  )
}
