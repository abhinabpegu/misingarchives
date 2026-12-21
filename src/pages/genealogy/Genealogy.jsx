import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, ExternalLink, GitBranch, Info, Users } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useCardStyle } from '../../utils/cardStyle'
import { clansData } from '../../data/learn/clans'
import {
  CLAN_GENEALOGIES,
  GENEALOGY_SOURCE,
  GENEALOGY_CITATIONS,
  MYTHOLOGICAL_NODES,
  findClanBySlug,
} from '../../data/genealogy'
import GenealogySidebar from '../../components/genealogy/GenealogySidebar'
import MythologicalTree from '../../components/genealogy/MythologicalTree'
import NodeInspector from '../../components/genealogy/NodeInspector'
import InfoModal from '../../components/genealogy/InfoModal'

const LANDMARKS = [
  { id: 'keyum', label: 'Ké:yum' },
  { id: 'sedi-melo', label: 'Se:dí–Me:lo' },
  { id: 'donyi', label: 'Do:nyi' },
  { id: 'polo', label: 'Po:lo' },
  { id: 'pedong', label: 'Pédong Na:né' },
  { id: 'doni', label: 'Do:ni (Abotani)' },
]

export default function Genealogy() {
  usePageTitle(
    'Mising Genealogy & Ancestry — Ké:yum to Do:ni (Abotani)',
    'Interactive Mising genealogy and ancestry tree from Ké:yum through Se:dí–Me:lo, Pédong Na:né, and Do:ni (Abotani), plus Mising clan lineages (Opín Amin).'
  )
  const { colors, isDarkMode } = useTheme()
  const { cardBase } = useCardStyle()
  const [selectedId, setSelectedId] = useState('keyum')
  const [infoOpen, setInfoOpen] = useState(false)

  const documentedClans = Object.entries(CLAN_GENEALOGIES)
    .filter(([, entry]) => entry?.documented)
    .map(([slug, entry]) => ({
      slug,
      entry,
      clan: findClanBySlug(slug),
    }))

  const eyebrow = {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.3px',
    color: colors.accentPrimary,
  }

  return (
    <div className="genealogy-page-wrap">
      {/* Compact Page Header */}
      <section style={{ marginBottom: '16px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ minWidth: 0, flex: '1 1 260px' }}>
            <span style={eyebrow}>Genealogy</span>
            <h1 style={{
              fontSize: 'clamp(22px, 4.5vw, 34px)',
              fontWeight: '800',
              margin: '4px 0 6px',
              color: colors.text,
              lineHeight: '1.18',
            }}>
              Ké:yum to Do:ni (Abotani)
            </h1>
            <p style={{
              fontSize: '13.5px',
              color: colors.textSecondary,
              lineHeight: '1.5',
              margin: 0,
              maxWidth: '640px',
            }}>
              Tap any name to explore the Mising–Tani mythological lineage.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="pill-btn genealogy-mobile-only"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '999px',
                border: `1px solid ${colors.borderHover}`,
                backgroundColor: colors.accentLight,
                color: colors.accentPrimary,
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                fontFamily: 'inherit',
                whiteSpace: 'nowrap',
              }}
            >
              <Info size={14} />
              Notes &amp; Sources
            </button>

            <Link
              to="/genealogy/clans"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '999px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bgSecondary,
                color: colors.text,
                fontSize: '12.5px',
                fontWeight: '600',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <Users size={14} color={colors.accentPrimary} />
              All {clansData.length} Clans
            </Link>
          </div>
        </div>

        {/* Mobile: compact attribution chip */}
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className="genealogy-mobile-only"
          style={{
            marginTop: '10px',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: '8px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bgSecondary,
            color: colors.textSecondary,
            fontSize: '11.5px',
            fontWeight: '600',
            cursor: 'pointer',
            fontFamily: 'inherit',
            textAlign: 'left',
          }}
        >
          <span>
            A project of <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>{' '}
            (<span style={{ color: colors.accentPrimary }}>{GENEALOGY_SOURCE.project}</span>)
          </span>
          <Info size={12} color={colors.accentPrimary} style={{ flexShrink: 0 }} />
        </button>

        {/* Desktop: full prominent project attribution banner */}
        <div
          className="genealogy-desktop-flex"
          style={{
            ...cardBase,
            marginTop: '14px',
            padding: '13px 18px',
            borderLeft: `3px solid ${colors.accentPrimary}`,
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: '1.6' }}>
            <strong style={{ color: colors.text }}>Project Attribution:</strong>{' '}
            This Genealogy section is a collaborative documentation initiative under{' '}
            <strong style={{ color: colors.accentPrimary }}>{GENEALOGY_SOURCE.project}</strong>, a project of{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>.
          </div>
          <a
            href={GENEALOGY_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pill-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.bg,
              color: colors.accentPrimary,
              fontSize: '12px',
              fontWeight: '700',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            sisangkebang.in
            <ExternalLink size={12} />
          </a>
        </div>
      </section>

      {/* Main Layout: Sidebar + Tree/Inspector */}
      <div className="genealogy-layout">
        <GenealogySidebar />

        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Horizontally scrollable landmark pills */}
          <div className="genealogy-landmarks" role="group" aria-label="Jump to key landmarks">
            {LANDMARKS.map((item) => {
              const active = selectedId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="pill-btn"
                  style={{
                    flexShrink: 0,
                    padding: '5px 11px',
                    borderRadius: '999px',
                    border: `1px solid ${active ? colors.accentPrimary : colors.border}`,
                    backgroundColor: active ? colors.accentLight : colors.bgSecondary,
                    color: active ? colors.accentPrimary : colors.textSecondary,
                    fontSize: '12px',
                    fontWeight: active ? '700' : '600',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Compact Selected Node Card */}
          <NodeInspector selectedId={selectedId} onSelect={setSelectedId} />

          {/* Interactive Tree Diagram (auto-scaled on mobile) */}
          <MythologicalTree selectedId={selectedId} onSelect={setSelectedId} />

          {/* Next Step: Highlighted Documented Clan Lineages */}
          {documentedClans.length > 0 && (
            <section
              aria-label="Documented clan genealogies"
              style={{
                ...cardBase,
                padding: '16px 18px',
                borderLeft: `3px solid ${colors.accentPrimary}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}>
                <div>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: colors.accentPrimary,
                  }}>
                    <GitBranch size={13} />
                    <span>Next: Documented Clan Lineages</span>
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: '13px', color: colors.textSecondary, lineHeight: '1.45' }}>
                    Explore interactive clan trees descending from Do:ni (Abotani).
                  </p>
                </div>

                <Link
                  to="/genealogy/clans"
                  style={{
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: colors.accentPrimary,
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  All {clansData.length} clans →
                </Link>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '10px',
              }}>
                {documentedClans.map(({ slug, entry, clan }) => (
                  <Link
                    key={slug}
                    to={`/genealogy/${slug}`}
                    className="card-interactive"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '13px 15px',
                      borderRadius: '12px',
                      border: `1.5px solid ${colors.accentPrimary}`,
                      backgroundColor: colors.accentLight,
                      color: colors.text,
                      textDecoration: 'none',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: colors.text }}>
                          {clan ? `${clan.misingName} Opín` : entry.title}
                        </span>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '0.4px',
                          padding: '2px 7px',
                          borderRadius: '999px',
                          backgroundColor: colors.accentPrimary,
                          color: isDarkMode ? colors.bg : '#fff',
                        }}>
                          Tree
                        </span>
                      </div>
                      <span style={{
                        display: 'block',
                        marginTop: '3px',
                        fontSize: '12px',
                        color: colors.textSecondary,
                      }}>
                        View interactive lineage
                      </span>
                    </div>
                    <ArrowRight size={18} color={colors.accentPrimary} style={{ flexShrink: 0 }} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Mobile minimal footer bar with modal trigger */}
          <div
            className="genealogy-mobile-only"
            style={{
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '4px 2px',
              fontSize: '12px',
              color: colors.textTertiary,
            }}
          >
            <span>{MYTHOLOGICAL_NODES.length} entries · {GENEALOGY_SOURCE.approvedBy}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: colors.accentPrimary,
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Sources &amp; Notes
              </button>
              <a
                href={GENEALOGY_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: colors.textSecondary,
                  fontWeight: '600',
                  textDecoration: 'none',
                }}
              >
                sisangkebang.in <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Desktop full Cosmological Notes & Citations */}
          <div
            className="genealogy-desktop-grid"
            style={{
              ...cardBase,
              padding: '20px 22px',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '22px',
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: '700', color: colors.text }}>
                Cosmological Notes
              </h3>
              <ul style={{
                margin: 0,
                paddingLeft: '18px',
                fontSize: '13px',
                color: colors.textSecondary,
                lineHeight: '1.7',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}>
                <li>
                  <strong style={{ color: colors.text }}>Ké:yum</strong> refers to the primordial void — the absolute beginning of creation.
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Se:dí–Me:lo</strong> is the union of Earth (<em>Se:dí</em>, feminine) and Sky (<em>Me:lo</em>, masculine), revered as the ultimate creator, though worship is directed toward <strong style={{ color: colors.text }}>Do:nyi–Po:lo</strong> (<em>Do:nyi</em> — Sun, female; <em>Po:lo</em> — Moon, male).
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Pédong Na:né</strong> (literally Mother Rain / Rain Goddess, female) is the great-great-granddaughter of Se:dí–Me:lo. After being wedded to <strong style={{ color: colors.text }}>Yi:dum Boté</strong> (the god of the winds), she created everything on earth, including human and supernatural beings — leading to <strong style={{ color: colors.text }}>Do:ni (Abotani)</strong> and the Tani tribes.
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Oral Tradition (Mibu/Mirí Abang):</strong> These creation myths occur in <em>Mibu/Mirí abang</em>, the rhapsodic chants of the shamans amongst the Adis and Misings. As narrated by shamans across communities, such myths tend to vary in their details as well as in their interpretations.
                </li>
              </ul>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px',
              borderLeft: `2px solid ${colors.accentPrimary}`,
              paddingLeft: '16px',
            }}>
              <div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.9px',
                  color: colors.accentPrimary,
                  marginBottom: '6px',
                }}>
                  <BookOpen size={13} />
                  <span>Sources &amp; Citations</span>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '13px', color: colors.textSecondary, lineHeight: '1.6' }}>
                  {GENEALOGY_SOURCE.summary}
                </p>
                <ol style={{
                  margin: 0,
                  paddingLeft: '18px',
                  fontSize: '12px',
                  color: colors.textSecondary,
                  lineHeight: '1.6',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}>
                  {GENEALOGY_CITATIONS.map((cite) => (
                    <li key={cite.id}>
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: colors.accentPrimary, textDecoration: 'none', fontWeight: '600' }}
                      >
                        {cite.label}{' '}
                        <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', paddingTop: '4px' }}>
                <Link
                  to="/genealogy/clans"
                  style={{
                    fontSize: '13px',
                    fontWeight: '700',
                    color: colors.accentPrimary,
                    textDecoration: 'none',
                  }}
                >
                  Open Mising Clan Directory →
                </Link>
                <span style={{ fontSize: '12px', color: colors.textTertiary }}>
                  {MYTHOLOGICAL_NODES.length} interactive entries
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal: Full Context, Cosmological Notes & Citations */}
      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="About This Genealogy"
        subtitle={`${GENEALOGY_SOURCE.project} · ${GENEALOGY_SOURCE.organization}`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <p style={{ margin: 0 }}>
            Mising and wider Tani oral traditions trace all Tani clans back to{' '}
            <strong style={{ color: colors.text }}>Do:ni (Abotani)</strong>, the mythical first human ancestor,
            and upward through <strong style={{ color: colors.text }}>Pédong Na:né</strong> and the creator union{' '}
            <strong style={{ color: colors.text }}>Se:dí–Me:lo</strong> to <strong style={{ color: colors.text }}>Ké:yum</strong>,
            the primordial void at the beginning of the universe.
          </p>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', color: colors.accentPrimary }}>
              Cosmological Notes
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                <strong style={{ color: colors.text }}>Ké:yum</strong> refers to the primordial void — the absolute beginning of creation.
              </li>
              <li>
                <strong style={{ color: colors.text }}>Se:dí–Me:lo</strong> is the union of Earth (<em>Se:dí</em>, feminine) and Sky (<em>Me:lo</em>, masculine), revered as the ultimate creator, though worship is directed toward <strong style={{ color: colors.text }}>Do:nyi–Po:lo</strong> (<em>Do:nyi</em> — Sun, female; <em>Po:lo</em> — Moon, male).
              </li>
              <li>
                <strong style={{ color: colors.text }}>Pédong Na:né</strong> (literally Mother Rain / Rain Goddess, female) is the great-great-granddaughter of Se:dí–Me:lo. After being wedded to <strong style={{ color: colors.text }}>Yi:dum Boté</strong> (the god of the winds), she created everything on earth, including human and supernatural beings — leading to <strong style={{ color: colors.text }}>Do:ni (Abotani)</strong> and the Tani tribes.
              </li>
              <li>
                <strong style={{ color: colors.text }}>Oral Tradition (Mibu/Mirí Abang):</strong> These creation myths occur in <em>Mibu/Mirí abang</em>, the rhapsodic chants of the shamans amongst the Adis and Misings. As narrated by shamans across communities, such myths tend to vary in their details as well as in their interpretations.
              </li>
            </ul>
          </div>

          <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: '14px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: colors.accentPrimary,
              marginBottom: '8px',
            }}>
              <BookOpen size={13} />
              <span>Project &amp; Citations</span>
            </div>
            <p style={{ margin: '0 0 10px' }}>
              {GENEALOGY_SOURCE.summary}
            </p>
            <ol style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px' }}>
              {GENEALOGY_CITATIONS.map((cite) => (
                <li key={cite.id}>
                  <a
                    href={cite.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: colors.accentPrimary, textDecoration: 'none', fontWeight: '600' }}
                  >
                    {cite.label}{' '}
                    <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </InfoModal>
    </div>
  )
}
