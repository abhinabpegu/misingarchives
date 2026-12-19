import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function NodePopover({
  node,
  eyebrow,
  body,
  nodeMap,
  anchorRect,
  pinned = true,
  onSelectNode,
  onClose,
}) {
  const { colors, isDarkMode } = useTheme()

  useEffect(() => {
    if (!node || !anchorRect || !pinned) return
    const onDown = (e) => {
      if (e.target.closest?.('[data-genealogy-popover="true"]')) return
      if (e.target.closest?.('.genealogy-node-btn')) return
      onClose()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [node, anchorRect, pinned, onClose])

  if (!node || !anchorRect || typeof window === 'undefined') return null

  const vw = window.innerWidth
  const vh = window.innerHeight

  if (!pinned) {
    const pillW = 128
    const centerX = anchorRect.left + anchorRect.width / 2
    const left = Math.max(12, Math.min(vw - pillW - 12, centerX - pillW / 2))
    const openAbove = anchorRect.top > 48
    const top = openAbove ? anchorRect.top - 6 : anchorRect.bottom + 6

    return createPortal(
      <div
        role="tooltip"
        data-genealogy-popover="true"
        style={{
          position: 'fixed',
          left: `${left}px`,
          top: `${top}px`,
          transform: openAbove ? 'translateY(-100%)' : 'none',
          padding: '4px 10px',
          borderRadius: '999px',
          backgroundColor: isDarkMode ? '#1c1a17' : '#ffffff',
          border: `1px solid ${colors.borderHover}`,
          boxShadow: `0 6px 18px ${colors.shadowColor}`,
          zIndex: 1300,
          pointerEvents: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '11px',
          fontWeight: '700',
          color: colors.text,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '15px',
          height: '15px',
          borderRadius: '999px',
          backgroundColor: colors.accentLight,
          color: colors.accentPrimary,
          fontSize: '10px',
          fontWeight: '800',
        }}>
          ?
        </span>
        <span>Click for info</span>
      </div>,
      document.body
    )
  }

  const popW = Math.min(310, vw - 24)
  const centerX = anchorRect.left + anchorRect.width / 2
  const left = Math.max(12, Math.min(vw - popW - 12, centerX - popW / 2))

  const spaceBelow = vh - anchorRect.bottom
  const openAbove = spaceBelow < 210 && anchorRect.top > 210
  const top = openAbove ? anchorRect.top - 8 : anchorRect.bottom + 8

  return createPortal(
    <div
      role="dialog"
      aria-label={`${node.label} details`}
      data-genealogy-popover="true"
      style={{
        position: 'fixed',
        left: `${left}px`,
        top: `${top}px`,
        transform: openAbove ? 'translateY(-100%)' : 'none',
        width: `${popW}px`,
        maxHeight: '60dvh',
        overflowY: 'auto',
        padding: '12px 14px',
        borderRadius: '12px',
        backgroundColor: isDarkMode ? '#1c1a17' : '#ffffff',
        border: `1.5px solid ${colors.accentPrimary}`,
        boxShadow: `0 14px 36px ${colors.shadowColor}`,
        zIndex: 1300,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ minWidth: 0 }}>
          {(eyebrow || node.role) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '2px' }}>
              {eyebrow && (
                <span style={{
                  fontSize: '10px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  color: colors.accentPrimary,
                }}>
                  {eyebrow}
                </span>
              )}
              {node.role && (
                <span style={{ fontSize: '10.5px', color: colors.textTertiary }}>
                  · {node.role}
                </span>
              )}
            </div>
          )}
          <strong style={{ fontSize: pinned ? '15px' : '13.5px', color: colors.text, lineHeight: '1.25' }}>
            {node.label}
            {node.bracketLabel && (
              <span style={{ fontSize: pinned ? '12.5px' : '11.5px', fontWeight: '700', color: colors.accentPrimary, marginLeft: '5px' }}>
                {node.bracketLabel}
              </span>
            )}
          </strong>
        </div>

        {pinned && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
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
            <X size={15} />
          </button>
        )}
      </div>

      {pinned && (node.gender || node.altNames?.length > 0) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {node.gender && (
            <span style={{
              fontSize: '10.5px',
              fontWeight: '600',
              color: colors.textSecondary,
              padding: '2px 8px',
              borderRadius: '999px',
              border: `1px dashed ${colors.borderHover}`,
            }}>
              {node.gender}
            </span>
          )}
          {node.altNames?.length > 0 && (
            <span style={{
              fontSize: '10.5px',
              fontWeight: '600',
              color: colors.textTertiary,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
            }}>
              Also: {node.altNames.join(' · ')}
            </span>
          )}
        </div>
      )}

      {body && (
        <p style={{ margin: 0, fontSize: pinned ? '12.5px' : '12px', color: colors.textSecondary, lineHeight: '1.5' }}>
          {body}
        </p>
      )}

      {!pinned && (
        <span style={{ fontSize: '10.5px', fontWeight: '600', color: colors.accentPrimary }}>
          Click for full info
        </span>
      )}

      {pinned && nodeMap && (node.parents?.length > 0 || node.children?.length > 0) && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          paddingTop: '8px',
          borderTop: `1px solid ${colors.border}`,
        }}>
          {node.parents?.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '10px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.7px',
                color: colors.textTertiary,
              }}>
                <ArrowUpRight size={12} /> From
              </span>
              {node.parents.map((pid) => {
                const parent = nodeMap[pid]
                if (!parent) return null
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => {
                      onSelectNode(pid)
                      onClose()
                    }}
                    className="pill-btn"
                    style={{
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: colors.bg,
                      color: colors.text,
                      fontSize: '11.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {parent.label}
                  </button>
                )
              })}
            </div>
          )}

          {node.children?.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '10px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.7px',
                color: colors.textTertiary,
              }}>
                <ArrowDownRight size={12} /> Leads to
              </span>
              {node.children.map((cid) => {
                const child = nodeMap[cid]
                if (!child) return null
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => {
                      onSelectNode(cid)
                      onClose()
                    }}
                    className="pill-btn"
                    style={{
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: `1px solid ${colors.accentPrimary}`,
                      backgroundColor: colors.accentPrimary,
                      color: isDarkMode ? colors.bg : '#fff',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {child.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>,
    document.body
  )
}
