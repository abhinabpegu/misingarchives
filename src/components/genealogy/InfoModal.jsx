import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function InfoModal({ open, title, subtitle, onClose, children }) {
  const { colors } = useTheme()

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="modal-backdrop-enter genealogy-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="modal-panel-enter genealogy-modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          color: colors.text,
          boxShadow: `0 24px 64px ${colors.shadowColor}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: colors.text, lineHeight: '1.3' }}>
              {title}
            </h2>
            {subtitle && (
              <p style={{ margin: '3px 0 0', fontSize: '12px', color: colors.textTertiary }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pill-btn"
            style={{
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.bg,
              color: colors.textSecondary,
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: '16px 20px 22px',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            fontSize: '13.5px',
            lineHeight: '1.68',
            color: colors.textSecondary,
          }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
