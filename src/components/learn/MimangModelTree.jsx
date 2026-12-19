import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, X } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import {
  ALAM_BRANCHES,
  ALL_MIMANG_MODEL_NODES,
  GAI_GAMIG_CHILDREN,
  GAI_GAMIG_ROOT,
  MIMANG_MODEL_SOURCE,
} from '../../data/learn/mimangModel'

function NodeChip({ node, selectedId, onSelect, prominent = false }) {
  const { colors, isDarkMode } = useTheme()
  const active = selectedId === node.id
  return (
    <button
      type="button"
      data-mimang-chip="true"
      onClick={(e) => onSelect(node.id, e.currentTarget)}
      aria-pressed={active}
      className="pill-btn"
      style={{
        padding: prominent ? '5px 10px' : '4px 8px',
        borderRadius: '7px',
        border: `1.5px solid ${active ? colors.accentPrimary : prominent ? colors.borderHover : colors.border}`,
        backgroundColor: active
          ? colors.accentPrimary
          : prominent
            ? colors.accentLight
            : colors.bg,
        color: active ? (isDarkMode ? colors.bg : '#fff') : colors.text,
        fontSize: prominent ? '12px' : '11.5px',
        fontWeight: prominent || active ? '700' : '600',
        cursor: 'pointer',
        fontFamily: 'inherit',
        lineHeight: '1.2',
        whiteSpace: 'nowrap',
      }}
    >
      {node.label}
    </button>
  )
}

function NodePopover({ node, anchorRect, onClose }) {
  const { colors, isDarkMode } = useTheme()
  if (!node || !anchorRect || typeof window === 'undefined') return null

  const vw = window.innerWidth
  const vh = window.innerHeight
  const popW = Math.min(280, vw - 24)
  const centerX = anchorRect.left + anchorRect.width / 2
  const left = Math.max(12, Math.min(vw - popW - 12, centerX - popW / 2))

  const spaceBelow = vh - anchorRect.bottom
  const openAbove = spaceBelow < 130 && anchorRect.top > 130
  const top = openAbove ? anchorRect.top - 8 : anchorRect.bottom + 8

  return createPortal(
    <div
      role="dialog"
      aria-label={`${node.label} meaning`}
      data-mimang-popover="true"
      style={{
        position: 'fixed',
        left: `${left}px`,
        top: `${top}px`,
        transform: openAbove ? 'translateY(-100%)' : 'none',
        width: `${popW}px`,
        padding: '11px 13px',
        borderRadius: '11px',
        backgroundColor: isDarkMode ? '#1c1a17' : '#ffffff',
        border: `1.5px solid ${colors.accentPrimary}`,
        boxShadow: `0 12px 32px ${colors.shadowColor}`,
        zIndex: 1300,
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '8px',
        marginBottom: '4px',
      }}>
        <div style={{ minWidth: 0 }}>
          <strong style={{ fontSize: '13.5px', color: colors.text, display: 'block', lineHeight: '1.25' }}>
            {node.label}
          </strong>
          <span style={{ fontSize: '10.5px', fontWeight: '600', color: colors.accentPrimary }}>
            {node.group}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close meaning"
          style={{
            background: 'none',
            border: 'none',
            padding: '2px',
            cursor: 'pointer',
            color: colors.textTertiary,
            display: 'flex',
            flexShrink: 0,
          }}
        >
          <X size={14} />
        </button>
      </div>
      <p style={{ margin: 0, fontSize: '12.5px', color: colors.textSecondary, lineHeight: '1.5' }}>
        {node.meaning}
      </p>
    </div>,
    document.body
  )
}

export default function MimangModelTree() {
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const [open, setOpen] = useState(false)
  const [popover, setPopover] = useState(null) // { id, rect }

  const handleSelect = (id, el) => {
    if (popover?.id === id) {
      setPopover(null)
      return
    }
    setPopover({ id, rect: el.getBoundingClientRect() })
  }

  useEffect(() => {
    if (!popover) return
    const onDown = (e) => {
      if (e.target.closest?.('[data-mimang-popover="true"]')) return
      if (e.target.closest?.('[data-mimang-chip="true"]')) return
      setPopover(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setPopover(null)
    }
    const onScroll = () => setPopover(null)

    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [popover])

  const selectedNode = popover ? ALL_MIMANG_MODEL_NODES.get(popover.id) : null

  return (
    <div style={{
      ...cardBase,
      marginTop: '16px',
      padding: '12px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}>
      {/* Header row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
      }}>
        <div style={{ minWidth: 0 }}>
          <span style={{
            fontSize: '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: colors.accentPrimary,
          }}>
            Mimang: Model · Weaving Art Technique
          </span>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: colors.textSecondary }}>
            {open ? 'Tap any term to see its English meaning.' : 'Explore the Gai gamig & Alam classification tree.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v)
            setPopover(null)
          }}
          aria-expanded={open}
          className="pill-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 11px',
            borderRadius: '999px',
            border: `1px solid ${open ? colors.border : colors.borderHover}`,
            backgroundColor: open ? colors.bg : colors.accentLight,
            color: open ? colors.textSecondary : colors.accentPrimary,
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
          }}
        >
          {open ? 'Hide model' : 'Show model'}
          <ChevronDown
            size={14}
            style={{
              transition: 'transform 0.2s ease',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>
      </div>

      {open && (
        <>
          {/* 1. Gai gamig tree (compact) */}
          <div style={{
            padding: '10px',
            borderRadius: '10px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bg,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
          }}>
            <NodeChip node={GAI_GAMIG_ROOT} selectedId={popover?.id} onSelect={handleSelect} prominent />
            <div style={{ width: '1.5px', height: '8px', backgroundColor: colors.borderHover }} aria-hidden="true" />
            <div style={{
              width: '100%',
              borderTop: `1.5px solid ${colors.borderHover}`,
              paddingTop: '7px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '5px',
            }}>
              {GAI_GAMIG_CHILDREN.map((item) => (
                <NodeChip key={item.id} node={item} selectedId={popover?.id} onSelect={handleSelect} />
              ))}
            </div>
          </div>

          {/* 2. Alam (System of graphs) tree (compact 2-col on mobile) */}
          <div style={{
            padding: '10px',
            borderRadius: '10px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bg,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}>
            <div style={{
              fontSize: '10.5px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: colors.textTertiary,
            }}>
              Alam — System of Graphs
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: '8px',
              alignItems: 'start',
            }}>
              {ALAM_BRANCHES.map((branch) => {
                const isKingkub = branch.id === 'kingkub-kilab'
                return (
                  <div
                    key={branch.id}
                    style={{
                      gridColumn: isKingkub ? '1 / -1' : undefined,
                      padding: '8px 9px',
                      borderRadius: '9px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: colors.bgSecondary,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div>
                      <NodeChip node={branch} selectedId={popover?.id} onSelect={handleSelect} prominent />
                    </div>

                    {branch.children?.map((child) => (
                      <div
                        key={child.id}
                        style={{
                          marginLeft: '6px',
                          paddingLeft: '8px',
                          borderLeft: `1.5px solid ${colors.borderHover}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                          <NodeChip node={child} selectedId={popover?.id} onSelect={handleSelect} />
                        </div>

                        {child.children && (
                          <div style={{
                            marginLeft: '4px',
                            paddingLeft: '7px',
                            borderLeft: `1.5px solid ${colors.border}`,
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px',
                          }}>
                            {child.children.map((leaf) => (
                              <NodeChip key={leaf.id} node={leaf} selectedId={popover?.id} onSelect={handleSelect} />
                            ))}
                          </div>
                        )}

                        {child.subBranches && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                            gap: '8px',
                          }}>
                            {child.subBranches.map((sub) => (
                              <div
                                key={sub.id}
                                style={{
                                  padding: '8px',
                                  borderRadius: '8px',
                                  border: `1px solid ${colors.border}`,
                                  backgroundColor: colors.bg,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '6px',
                                }}
                              >
                                <div>
                                  <NodeChip node={sub} selectedId={popover?.id} onSelect={handleSelect} prominent />
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                  {sub.items.map((item) => (
                                    <React.Fragment key={item.id}>
                                      <NodeChip node={item} selectedId={popover?.id} onSelect={handleSelect} />
                                      {item.children && (
                                        <div style={{
                                          width: '100%',
                                          marginLeft: '6px',
                                          paddingLeft: '7px',
                                          borderLeft: `1.5px solid ${colors.borderHover}`,
                                          display: 'flex',
                                          flexWrap: 'wrap',
                                          gap: '4px',
                                        }}>
                                          {item.children.map((nested) => (
                                            <NodeChip key={nested.id} node={nested} selectedId={popover?.id} onSelect={handleSelect} />
                                          ))}
                                        </div>
                                      )}
                                    </React.Fragment>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '11px', color: colors.textTertiary }}>
            Source: <strong style={{ color: colors.textSecondary }}>{MIMANG_MODEL_SOURCE}</strong>
          </p>
        </>
      )}

      <NodePopover
        node={selectedNode}
        anchorRect={popover?.rect}
        onClose={() => setPopover(null)}
      />
    </div>
  )
}
