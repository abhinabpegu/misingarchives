import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { X, ArrowUpRight, Calendar, MapPin, Clock, Sparkles, Mail, CheckCircle2 } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const DISMISS_KEY = 'internshipPopupDismissed_2026'
const APPLY_URL = 'https://forms.gle/61xSwkJ46GBdm6b29'
const CONTACT_EMAIL = 'contact@misingarchives.co.in'

const DETAILS = [
  { label: 'Internship Period', value: 'December 28, 2026 – January 28, 2027 (1 Month)' },
  { label: 'Mode', value: 'Remote / Flexible' },
  { label: 'Type', value: 'Paid Internship' },
  { label: 'Last Date to Apply', value: 'December 25, 2026' },
  {
    label: 'Eligibility',
    value: 'Open to all students interested in textile design, handloom art, surface pattern design, or pixel art.',
  },
  { label: 'Stipend', value: 'Rs. 1,000' },
]

const WHAT_YOU_WILL_DO = [
  'Study the geometry, symmetry, and traditional weaving structures of 30–40 Mising handloom motifs.',
  'Translate these woven patterns into crisp, grid-accurate pixel art (mirroring the warp-and-weft logic of handloom graphs).',
]

const WHAT_YOU_WILL_RECEIVE = [
  'An official Internship Certificate from Mising Archives (affiliated with Takam Mising Sí:Sang Kébang).',
  'Full Artist Credit & Portfolio Visibility: Your recreated motifs will be showcased on misingarchives.co.in and featured across our promotional posts and videos with proper credit to you.',
  'Hands-on practice translating real indigenous handloom motifs into clean digital graph/pixel artwork.',
]

export default function InternshipPopup() {
  const { isDarkMode, colors } = useTheme()
  const location = useLocation()
  const [visible, setVisible] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const isInternalRoute = /^\/(manage|artisan|admin|dictionary-admin)/.test(location.pathname)

  useEffect(() => {
    if (isInternalRoute) return
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === 'true') return
    } catch {
      /* ignore storage errors */
    }
    const timer = setTimeout(() => setVisible(true), 1200)
    return () => clearTimeout(timer)
  }, [isInternalRoute])

  useEffect(() => {
    if (!modalOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [modalOpen])

  const handleDismiss = () => {
    setVisible(false)
    setModalOpen(false)
    try {
      sessionStorage.setItem(DISMISS_KEY, 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  if (isInternalRoute || (!visible && !modalOpen)) return null

  return (
    <>
      {/* Subtle floating pop-up card */}
      {visible && !modalOpen && (
        <aside
          role="dialog"
          aria-label="Handloom Motif & Textile Pixel Art Internship"
          className="modal-panel-enter"
          style={{
            position: 'fixed',
            left: '20px',
            bottom: '20px',
            zIndex: 95,
            width: 'min(350px, calc(100vw - 40px))',
            backgroundColor: isDarkMode ? 'rgba(26, 24, 21, 0.92)' : 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${colors.border}`,
            borderRadius: '16px',
            padding: '16px 18px',
            boxShadow: `0 16px 40px ${colors.shadowColor}`,
            color: colors.text,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span className="live-dot" />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: colors.accentPrimary,
                }}
              >
                Call for Interns · Apply by Dec 25
              </span>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss internship notice"
              style={{
                background: 'transparent',
                border: 'none',
                color: colors.textTertiary,
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
                borderRadius: '6px',
                flexShrink: 0,
              }}
            >
              <X size={16} />
            </button>
          </div>

          <h4
            style={{
              margin: '8px 0 6px',
              fontSize: '15px',
              fontWeight: '700',
              lineHeight: '1.35',
              color: colors.text,
            }}
          >
            Handloom Motif &amp; Textile Pixel Art Internship
          </h4>

          <p
            style={{
              margin: '0 0 12px',
              fontSize: '12.5px',
              lineHeight: '1.5',
              color: colors.textSecondary,
            }}
          >
            1-month remote internship (Dec 28, 2026 – Jan 28, 2027) translating 30–40 Mising handloom motifs into pixel art.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              style={{
                padding: '7px 12px',
                borderRadius: '9px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.accentLight,
                color: colors.accentPrimary,
                fontSize: '12.5px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              View Details
            </button>

            <a
              href={APPLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '7px 13px',
                borderRadius: '9px',
                backgroundColor: colors.accentPrimary,
                color: isDarkMode ? colors.bg : '#fff',
                fontSize: '12.5px',
                fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              Apply Now
              <ArrowUpRight size={14} />
            </a>
          </div>
        </aside>
      )}

      {/* Full details modal */}
      {modalOpen &&
        createPortal(
          <div
            className="modal-backdrop-enter"
            onClick={() => setModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: isDarkMode ? 'rgba(15, 14, 12, 0.72)' : 'rgba(16, 18, 28, 0.5)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1200,
              padding: '16px',
            }}
          >
            <div
              className="modal-panel-enter"
              role="dialog"
              aria-modal="true"
              aria-label="Handloom Motif & Textile Pixel Art Internship Details"
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: colors.bgSecondary,
                borderRadius: '18px',
                maxWidth: '640px',
                width: '100%',
                maxHeight: 'calc(100dvh - 32px)',
                overflow: 'auto',
                boxShadow: `0 24px 64px ${colors.shadowColor}`,
                border: `1px solid ${colors.border}`,
                backdropFilter: 'blur(16px)',
                color: colors.text,
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '20px 24px',
                  borderBottom: `1px solid ${colors.border}`,
                  backgroundColor: colors.bgTertiary,
                  backdropFilter: 'blur(10px)',
                  position: 'sticky',
                  top: 0,
                  zIndex: 2,
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: colors.accentPrimary,
                      marginBottom: '6px',
                    }}
                  >
                    <Sparkles size={13} />
                    Call for Interns
                  </div>
                  <h3 style={{ fontSize: '19px', fontWeight: '700', margin: 0, lineHeight: '1.3', color: colors.text }}>
                    Handloom Motif &amp; Textile Pixel Art Internship
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: colors.textSecondary }}>
                    Mising Archives (affiliated with Takam Mising Sí:sang) · misingarchives.co.in
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  style={{
                    background: colors.accentLight,
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: colors.accentPrimary,
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.65', color: colors.textSecondary }}>
                  We are inviting students from Textile Design, Handloom, Fine Arts, and Visual Communication
                  backgrounds (or anyone with a strong eye for traditional patterns) to join Mising Archives for a
                  1-month creative internship.
                </p>

                {/* Quick metadata pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={pillStyle(colors)}>
                    <Calendar size={13} /> Dec 28, 2026 – Jan 28, 2027
                  </span>
                  <span style={pillStyle(colors)}>
                    <MapPin size={13} /> Remote / Flexible
                  </span>
                  <span style={pillStyle(colors)}>
                    <Clock size={13} /> Rs. 1,000 stipend · Apply by Dec 25, 2026
                  </span>
                </div>

                {/* What You Will Do */}
                <section>
                  <h4 style={sectionHeadingStyle(colors)}>What You Will Do</h4>
                  <ul style={listStyle}>
                    {WHAT_YOU_WILL_DO.map((item) => (
                      <li key={item} style={listItemStyle(colors)}>
                        <CheckCircle2 size={15} style={{ color: colors.accentPrimary, flexShrink: 0, marginTop: '3px' }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Internship Details */}
                <section>
                  <h4 style={sectionHeadingStyle(colors)}>Internship Details</h4>
                  <div
                    style={{
                      border: `1px solid ${colors.border}`,
                      borderRadius: '12px',
                      overflow: 'hidden',
                    }}
                  >
                    {DETAILS.map((row, idx) => (
                      <div
                        key={row.label}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(130px, 160px) 1fr',
                          gap: '10px',
                          padding: '10px 14px',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          borderTop: idx === 0 ? 'none' : `1px solid ${colors.border}`,
                          backgroundColor: idx % 2 === 0 ? 'transparent' : colors.accentLight,
                        }}
                      >
                        <span style={{ fontWeight: '600', color: colors.text }}>{row.label}</span>
                        <span style={{ color: colors.textSecondary }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* What You Will Receive */}
                <section>
                  <h4 style={sectionHeadingStyle(colors)}>What You Will Receive</h4>
                  <ul style={listStyle}>
                    {WHAT_YOU_WILL_RECEIVE.map((item) => (
                      <li key={item} style={listItemStyle(colors)}>
                        <CheckCircle2 size={15} style={{ color: colors.accentPrimary, flexShrink: 0, marginTop: '3px' }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* How to Apply */}
                <section
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    backgroundColor: colors.accentLight,
                    border: `1px solid ${colors.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: colors.text }}>How to Apply</div>
                      <div style={{ fontSize: '12.5px', color: colors.textSecondary, marginTop: '2px' }}>
                        Fill out the application form before December 25, 2026.
                      </div>
                    </div>

                    <a
                      href={APPLY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 18px',
                        borderRadius: '10px',
                        backgroundColor: colors.accentPrimary,
                        color: isDarkMode ? colors.bg : '#fff',
                        fontSize: '13.5px',
                        fontWeight: '700',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Open Application Form
                      <ArrowUpRight size={15} />
                    </a>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12.5px',
                      color: colors.textSecondary,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Mail size={13} style={{ color: colors.accentPrimary, flexShrink: 0 }} />
                    <span>For any queries, reach out via</span>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      style={{ color: colors.accentPrimary, fontWeight: '600', textDecoration: 'none' }}
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </div>
                </section>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

function pillStyle(colors) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '5px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: colors.accentLight,
    color: colors.accentPrimary,
    border: `1px solid ${colors.border}`,
  }
}

function sectionHeadingStyle(colors) {
  return {
    margin: '0 0 10px',
    fontSize: '13.5px',
    fontWeight: '700',
    letterSpacing: '0.02em',
    color: colors.text,
  }
}

const listStyle = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
}

function listItemStyle(colors) {
  return {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '9px',
    fontSize: '13.5px',
    lineHeight: '1.55',
    color: colors.textSecondary,
  }
}
