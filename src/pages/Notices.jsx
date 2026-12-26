import React, { useState } from 'react'
import { Calendar, CheckCircle2, ChevronDown, ChevronUp, Clock, Mail, Sparkles } from 'lucide-react'
import { noticesData } from '../data/notices'
import { useTheme } from '../context/ThemeContext'
import { useCardStyle } from '../utils/cardStyle'
import { formatDate } from '../utils/formatDate'
import { usePageTitle } from '../hooks/usePageTitle'

export default function Notices() {
  usePageTitle('Notices Archive')
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const [expandedId, setExpandedId] = useState(noticesData[0]?.id ?? null)

  const sortedNotices = [...noticesData].sort((a, b) =>
    b.publishedDate.localeCompare(a.publishedDate)
  )

  const eyebrow = {
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    color: colors.accentPrimary,
  }

  const sectionWrap = {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '0 clamp(20px, 5vw, 40px)',
  }

  const getStatusStyle = (status) => {
    if (status === 'Open') {
      return {
        backgroundColor: colors.accentLight,
        color: colors.accentPrimary,
        border: `1px solid ${colors.borderHover}`,
      }
    }
    return {
      backgroundColor: colors.bgTertiary,
      color: colors.textSecondary,
      border: `1px solid ${colors.border}`,
    }
  }

  return (
    <div>
      {/* Page intro */}
      <section style={{ ...sectionWrap, padding: '48px clamp(20px, 5vw, 40px) 0' }}>
        <span style={eyebrow}>Archive</span>
        <h1 style={{ fontSize: '34px', fontWeight: '700', margin: '10px 0 8px', color: colors.text }}>
          Notices &amp; Opportunities
        </h1>
        <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', maxWidth: '640px' }}>
          A public record of past calls, internships, and community announcements from Mising Archives.
        </p>
      </section>

      {/* Notices list */}
      <section style={{ ...sectionWrap, padding: '32px clamp(20px, 5vw, 40px) 64px' }}>
        {sortedNotices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {sortedNotices.map((notice) => {
              const isExpanded = expandedId === notice.id
              return (
                <article
                  key={notice.id}
                  style={{
                    ...cardBase,
                    padding: '22px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  {/* Top metadata row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          backgroundColor: colors.accentLight,
                          color: colors.accentPrimary,
                        }}
                      >
                        <Sparkles size={12} />
                        {notice.type}
                      </span>

                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          ...getStatusStyle(notice.status),
                        }}
                      >
                        {notice.status}
                      </span>

                      <span style={{ fontSize: '12px', color: colors.textTertiary }}>
                        Posted {formatDate(notice.publishedDate)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : notice.id)}
                      aria-expanded={isExpanded}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.bgTertiary,
                        color: colors.textSecondary,
                        fontSize: '12.5px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      {isExpanded ? 'Hide details' : 'View details'}
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>

                  {/* Title & Summary */}
                  <div>
                    <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: '700', color: colors.text }}>
                      {notice.title}
                    </h2>
                    <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.65', color: colors.textSecondary }}>
                      {notice.summary}
                    </p>
                  </div>

                  {/* Quick pills */}
                  {(notice.period || notice.deadline) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {notice.period && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor: colors.bgTertiary,
                            color: colors.textSecondary,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          <Calendar size={13} style={{ color: colors.accentPrimary }} />
                          {notice.period}
                        </span>
                      )}
                      {notice.deadline && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor: colors.bgTertiary,
                            color: colors.textSecondary,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          <Clock size={13} style={{ color: colors.accentPrimary }} />
                          Deadline: {notice.deadline}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Expanded details */}
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '6px',
                        paddingTop: '18px',
                        borderTop: `1px solid ${colors.border}`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '18px',
                      }}
                    >
                      {notice.intro && (
                        <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.65', color: colors.textSecondary }}>
                          {notice.intro}
                        </p>
                      )}

                      {notice.details?.length > 0 && (
                        <div
                          style={{
                            border: `1px solid ${colors.border}`,
                            borderRadius: '12px',
                            overflow: 'hidden',
                          }}
                        >
                          {notice.details.map((row, idx) => (
                            <div
                              key={row.label}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(130px, 180px) 1fr',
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
                      )}

                      {notice.sections?.map((section) => (
                        <div key={section.heading}>
                          <h3 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: '700', color: colors.text }}>
                            {section.heading}
                          </h3>
                          <ul
                            style={{
                              margin: 0,
                              padding: 0,
                              listStyle: 'none',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                            }}
                          >
                            {section.items.map((item) => (
                              <li
                                key={item}
                                style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '9px',
                                  fontSize: '13.5px',
                                  lineHeight: '1.55',
                                  color: colors.textSecondary,
                                }}
                              >
                                <CheckCircle2
                                  size={15}
                                  style={{ color: colors.accentPrimary, flexShrink: 0, marginTop: '3px' }}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      {notice.contactEmail && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            color: colors.textSecondary,
                            flexWrap: 'wrap',
                          }}
                        >
                          <Mail size={14} style={{ color: colors.accentPrimary, flexShrink: 0 }} />
                          <span>Queries:</span>
                          <a
                            href={`mailto:${notice.contactEmail}`}
                            style={{ color: colors.accentPrimary, fontWeight: '600', textDecoration: 'none' }}
                          >
                            {notice.contactEmail}
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        ) : (
          <p style={{ fontSize: '14px', color: colors.textSecondary }}>No archived notices yet.</p>
        )}
      </section>
    </div>
  )
}
