import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ExternalLink, Users } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useCardStyle } from '../../utils/cardStyle'
import { clansData } from '../../data/learn/clans'
import {
  GENEALOGY_SOURCE,
  GENEALOGY_CITATIONS,
  MYTHOLOGICAL_NODES,
} from '../../data/genealogy'
import GenealogySidebar from '../../components/genealogy/GenealogySidebar'
import MythologicalTree from '../../components/genealogy/MythologicalTree'
import NodeInspector from '../../components/genealogy/NodeInspector'

export default function Genealogy() {
  usePageTitle('Mythological Genealogy — Kéyum to Abotani')
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const [selectedId, setSelectedId] = useState('keyum')

  const eyebrow = {
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    color: colors.accentPrimary,
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px clamp(20px, 5vw, 40px) 64px' }}>
      {/* Page Header */}
      <section style={{ marginBottom: '24px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '18px',
        }}>
          <div style={{ maxWidth: '760px' }}>
            <span style={eyebrow}>Genealogy &amp; Opín Amin</span>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '10px 0 10px', color: colors.text }}>
              Kéyum to Do:ni (Abotani)
            </h1>
            <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', margin: 0 }}>
              Mising and wider Tani oral traditions trace all Tani clans back to{' '}
              <strong style={{ color: colors.text }}>Do:ni (Abotani)</strong>, the mythical first human ancestor,
              and upward through <strong style={{ color: colors.text }}>Pédong Na:né</strong> and the creator union{' '}
              <strong style={{ color: colors.text }}>Se:dí–Me:lo</strong> to <strong style={{ color: colors.text }}>Kéyum</strong>,
              the primordial void at the beginning of the universe. Select any name in the diagram below to read its context.
            </p>
          </div>

          <Link
            to="/genealogy/clans"
            className="pill-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '10px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.bgSecondary,
              color: colors.accentPrimary,
              fontSize: '13px',
              fontWeight: '700',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            <Users size={15} />
            Browse All {clansData.length} Clans (Opín Amin) →
          </Link>
        </div>

        {/* Prominent Organization & Project Attribution Banner */}
        <div style={{
          ...cardBase,
          padding: '14px 18px',
          borderLeft: `3px solid ${colors.accentPrimary}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: '1.6' }}>
            <strong style={{ color: colors.text }}>Project Attribution:</strong>{' '}
            This Genealogy section is a collaborative documentation initiative under{' '}
            <strong style={{ color: colors.accentPrimary }}>{GENEALOGY_SOURCE.project}</strong>, a project of{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.organization}</strong>, approved by{' '}
            <strong style={{ color: colors.text }}>{GENEALOGY_SOURCE.approvedBy}</strong>.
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

        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Quick-jump pills for key cosmological landmarks */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textTertiary, marginRight: '4px' }}>
              Key landmarks:
            </span>
            {[
              { id: 'keyum', label: 'Kéyum (Void)' },
              { id: 'sedi-melo', label: 'Se:dí–Me:lo (Creator)' },
              { id: 'donyi', label: 'Jité/Jiné (Do:nyi)' },
              { id: 'polo', label: 'Lo:né/Mo:né (Po:lo)' },
              { id: 'pedong', label: 'Pédong Na:né' },
              { id: 'doni', label: 'Do:ni (Abotani)' },
            ].map((item) => {
              const active = selectedId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="pill-btn"
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: `1px solid ${active ? colors.accentPrimary : colors.border}`,
                    backgroundColor: active ? colors.accentLight : colors.bgSecondary,
                    color: active ? colors.accentPrimary : colors.textSecondary,
                    fontSize: '12px',
                    fontWeight: active ? '700' : '600',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Interactive Detail Card */}
          <NodeInspector selectedId={selectedId} onSelect={setSelectedId} />

          {/* Interactive Tree Diagram */}
          <MythologicalTree selectedId={selectedId} onSelect={setSelectedId} />

          {/* Anthropological Summary & Citations */}
          <div
            style={{
              ...cardBase,
              padding: '20px 22px',
              display: 'grid',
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
                  <strong style={{ color: colors.text }}>Kéyum</strong> refers to the primordial void — the absolute beginning of creation.
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Se:dí–Me:lo</strong> is the union of Earth (<em>Se:dí</em>, feminine) and Sky (<em>Me:lo</em>, masculine), revered as the ultimate creator, though worship is directed toward <strong style={{ color: colors.text }}>Do:nyi–Po:lo</strong> (<em>Do:nyi</em> — Sun, female; <em>Po:lo</em> — Moon, male).
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Pédong Na:né</strong> (literally Mother Rain / Rain Goddess, female) is the great-great-granddaughter of Se:dí–Me:lo. After being wedded to <strong style={{ color: colors.text }}>Yi:dum Boté</strong> (the god of the winds), she created everything on earth, including human and supernatural beings — leading to <strong style={{ color: colors.text }}>Do:ni (Abotani)</strong> and the Tani tribes.
                </li>
                <li>
                  <strong style={{ color: colors.text }}>Oral Tradition (Mibu/Miri A:bangs):</strong> These creation myths occur in <em>Mibu/Miri a:bangs</em>, the rhapsodic chants of the shamans amongst the Adis and Misings. As narrated by shamans across communities, such myths tend to vary in their details as well as in their interpretations.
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
    </div>
  )
}
