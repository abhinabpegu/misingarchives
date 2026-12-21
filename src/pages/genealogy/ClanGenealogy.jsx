import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, GitBranch, ExternalLink, FileQuestion, Mail, BookOpen, Info } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useCardStyle } from '../../utils/cardStyle'
import AudioButton from '../../components/AudioButton'
import GenealogySidebar from '../../components/genealogy/GenealogySidebar'
import KumbangTree from '../../components/genealogy/KumbangTree'
import InfoModal from '../../components/genealogy/InfoModal'
import { GENEALOGY_SOURCE, getClanGenealogy } from '../../data/genealogy'

export default function ClanGenealogy() {
  const { clan: rawSlug } = useParams()
  const { colors, isDarkMode } = useTheme()
  const { cardBase } = useCardStyle()
  const { clan, slug, documented, entry } = getClanGenealogy(rawSlug)
  const [infoOpen, setInfoOpen] = useState(false)

  usePageTitle(
    clan
      ? `${clan.misingName} (${clan.legalSpelling.split(',')[0].trim()}) Clan Genealogy & Ancestry`
      : 'Clan Genealogy',
    clan
      ? documented && entry?.summary
        ? entry.summary
        : `${clan.misingName} Opín (${clan.legalSpelling}) — Mising clan genealogy, ancestry from Do:ni (Abotani), IPA ${clan.ipa}, and pronunciation.`
      : undefined
  )

  const eyebrow = {
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    color: colors.accentPrimary,
  }

  return (
    <div className="genealogy-page-wrap">
      {/* Compact Breadcrumb + Header */}
      <section style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <Link
            to="/genealogy"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12.5px',
              fontWeight: '600',
              color: colors.accentPrimary,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={13} />
            Mythological
          </Link>
          <span style={{ color: colors.textTertiary, fontSize: '12px' }}>/</span>
          <span style={eyebrow}>{clan ? clan.misingName : rawSlug}</span>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 'clamp(22px, 4.5vw, 34px)', fontWeight: '800', margin: 0, color: colors.text, lineHeight: '1.18' }}>
              {clan ? `${clan.misingName} Opín` : 'Clan Genealogy'}
            </h1>
            {clan && (
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: colors.textSecondary }}>
                Common spellings: <strong style={{ color: colors.text }}>{clan.legalSpelling}</strong>{' '}
                <span style={{ color: colors.textTertiary, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: '12px' }}>
                  {clan.ipa}
                </span>
              </p>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {clan && <AudioButton src={clan.voice} />}
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="pill-btn genealogy-mobile-only"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '7px 11px',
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
              Source
            </button>
          </div>
        </div>

        {/* Desktop: Project Attribution Banner */}
        <div
          className="genealogy-desktop-flex"
          style={{
            ...cardBase,
            marginTop: '14px',
            padding: '12px 16px',
            borderLeft: `3px solid ${colors.accentPrimary}`,
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '13px',
            color: colors.textSecondary,
          }}
        >
          <span>
            Part of the <strong style={{ color: colors.accentPrimary }}>{GENEALOGY_SOURCE.project}</strong> project by{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>.
          </span>
          <a
            href={GENEALOGY_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: colors.accentPrimary,
              fontWeight: '700',
              textDecoration: 'none',
            }}
          >
            sisangkebang.in <ExternalLink size={12} />
          </a>
        </div>
      </section>

      <div className="genealogy-layout">
        <GenealogySidebar activeClanSlug={slug} />

        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!clan ? (
            <div style={{ ...cardBase, padding: '40px 24px', textAlign: 'center' }}>
              <FileQuestion size={28} color={colors.accentPrimary} style={{ marginBottom: '10px' }} />
              <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: '700', color: colors.text }}>
                Clan "{rawSlug}" not found
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '14px', color: colors.textSecondary }}>
                We could not match this URL to a listed Mising Opín. You can explore the mythological root or browse all listed clans.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <Link
                  to="/genealogy"
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    backgroundColor: colors.accentPrimary,
                    color: isDarkMode ? colors.bg : '#fff',
                    textDecoration: 'none',
                    fontSize: '13px',
                    fontWeight: '700',
                  }}
                >
                  Mythological Genealogy
                </Link>
                <Link
                  to="/genealogy/clans"
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bg,
                    color: colors.text,
                    textDecoration: 'none',
                    fontSize: '13px',
                    fontWeight: '600',
                  }}
                >
                  Browse All Clans
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Mythological Root Connector */}
              <div className="genealogy-landmarks" style={{
                ...cardBase,
                padding: '10px 14px',
                fontSize: '12px',
                color: colors.textSecondary,
              }}>
                <GitBranch size={14} color={colors.accentPrimary} style={{ flexShrink: 0 }} />
                <span style={{ whiteSpace: 'nowrap' }}>Ké:yum</span>
                <span>→</span>
                <span style={{ whiteSpace: 'nowrap' }}>Se:dí–Me:lo</span>
                <span>→</span>
                <span style={{ whiteSpace: 'nowrap' }}>Pédong</span>
                <span>→</span>
                <Link to="/genealogy" style={{ color: colors.accentPrimary, fontWeight: '700', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  Do:ni
                </Link>
                <span>→</span>
                <strong style={{ color: colors.text, whiteSpace: 'nowrap' }}>{clan.misingName}</strong>
              </div>

              {/* Documented Clan Lineage OR Pending State */}
              {documented && entry ? (
                <>
                  {slug === 'kumbang' ? (
                    <>
                      <KumbangTree />
                      <div style={{
                        ...cardBase,
                        padding: '15px 18px',
                        borderLeft: `3px solid ${colors.accentPrimary}`,
                        fontSize: '13.5px',
                        color: colors.textSecondary,
                        lineHeight: '1.65',
                      }}>
                        <p style={{ margin: 0, color: colors.text, fontWeight: '600' }}>
                          Developed through the collaborative efforts of Takam Mising Sí:sang Kébang and Kumbang Ope: Kébang.
                        </p>
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span>Mg. Neheru Kumbang, President of KOK</span>
                          <span>Mg. Pradip Kumbang, GS of KOK</span>
                        </div>
                      </div>
                      <div style={{
                        backgroundColor: colors.accentLight,
                        border: `1.5px solid ${colors.accentPrimary}`,
                        borderLeft: `4px solid ${colors.accentPrimary}`,
                        borderRadius: '12px',
                        padding: '16px 18px',
                        fontSize: '13.5px',
                        color: colors.text,
                        lineHeight: '1.65',
                      }}>
                        <strong style={{ color: colors.accentPrimary }}>Lineage Note:</strong>{' '}
                        By lineage, the Kumbang clan is closely related to the Minyong Adi subtribe of Arunachal Pradesh.
                      </div>
                    </>
                  ) : (
                    <div style={{ ...cardBase, padding: '22px' }}>
                      <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700', color: colors.text }}>
                        {entry.title || `${clan.misingName} Descendants`}
                      </h3>
                      {entry.summary && (
                        <p style={{ margin: '0 0 16px', fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7' }}>
                          {entry.summary}
                        </p>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {entry.lineage?.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '10px',
                              border: `1px solid ${colors.border}`,
                              backgroundColor: colors.bg,
                            }}
                          >
                            <strong style={{ color: colors.text }}>{item.label}</strong>
                            {item.note && (
                              <p style={{ margin: '4px 0 0', fontSize: '13px', color: colors.textSecondary }}>
                                {item.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Source Citation Box */}
                  <div style={{
                    ...cardBase,
                    padding: '18px 20px',
                    borderLeft: `3px solid ${colors.accentPrimary}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      letterSpacing: '0.9px',
                      color: colors.accentPrimary,
                    }}>
                      <BookOpen size={13} />
                      <span>Source</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: colors.textSecondary, lineHeight: '1.65' }}>
                      <strong style={{ color: colors.text }}>{entry.source}</strong> — documented under the{' '}
                      <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.project}</strong> project of{' '}
                      <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>{' '}
                      (<a href={GENEALOGY_SOURCE.url} target="_blank" rel="noopener noreferrer" style={{ color: colors.accentPrimary, fontWeight: '600', textDecoration: 'none' }}>sisangkebang.in</a>).
                    </p>
                  </div>
                </>
              ) : (
                <div style={{
                  ...cardBase,
                  padding: '28px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}>
                  <span style={{
                    alignSelf: 'flex-start',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: colors.accentPrimary,
                    backgroundColor: colors.accentLight,
                    padding: '4px 9px',
                    borderRadius: '6px',
                  }}>
                    Documentation in progress
                  </span>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: colors.text }}>
                    {clan.misingName} descendant genealogy is not yet published here
                  </h3>
                  <p style={{ margin: 0, fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', maxWidth: '660px' }}>
                    Verified descendant lineages for individual Mising clans are only published after review with community elders and clan records, in alignment with{' '}
                    <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.project}</strong> ({GENEALOGY_SOURCE.organization}).
                    If you have a documented lineage or oral record for the {clan.misingName} clan, please share it with us.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
                    <Link
                      to="/contact"
                      className="btn-fancy"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '9px 15px',
                        borderRadius: '10px',
                        backgroundColor: colors.accentPrimary,
                        color: isDarkMode ? colors.bg : '#fff',
                        textDecoration: 'none',
                        fontSize: '13px',
                        fontWeight: '700',
                      }}
                    >
                      <Mail size={14} />
                      Contribute clan records
                    </Link>
                    <a
                      href={GENEALOGY_SOURCE.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost-fancy"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '9px 15px',
                        borderRadius: '10px',
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.bg,
                        color: colors.text,
                        textDecoration: 'none',
                        fontSize: '13px',
                        fontWeight: '600',
                      }}
                    >
                      Odong Kinsulai (sisangkebang.in)
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={clan ? `${clan.misingName} — Source & Project` : 'Sources'}
        subtitle={`${GENEALOGY_SOURCE.project} · ${GENEALOGY_SOURCE.organization}`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {entry?.summary && <p style={{ margin: 0 }}>{entry.summary}</p>}
          <p style={{ margin: 0 }}>
            <strong style={{ color: colors.text }}>Source:</strong>{' '}
            {entry?.source || GENEALOGY_SOURCE.approvedBy} — documented under the{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.project}</strong> project of{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>.
          </p>
          <a
            href={GENEALOGY_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: colors.accentPrimary,
              fontWeight: '700',
              textDecoration: 'none',
            }}
          >
            sisangkebang.in <ExternalLink size={13} />
          </a>
        </div>
      </InfoModal>
    </div>
  )
}
