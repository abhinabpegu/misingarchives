import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpDown, Search, ArrowRight, ArrowLeft, ExternalLink } from 'lucide-react'
import { clansData } from '../../data/learn/clans'
import { CLAN_GENEALOGIES, GENEALOGY_SOURCE, getClanSlug } from '../../data/genealogy'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import AudioButton from '../../components/AudioButton'
import GenealogySidebar from '../../components/genealogy/GenealogySidebar'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ClanDirectory() {
  usePageTitle('Mising Opín Amin — Clans & Genealogy')
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const [sortDir, setSortDir] = useState('asc')
  const [query, setQuery] = useState('')

  const sortedClans = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = clansData.filter(
      (row) =>
        !q ||
        row.misingName.toLowerCase().includes(q) ||
        row.legalSpelling.toLowerCase().includes(q) ||
        row.ipa.toLowerCase().includes(q)
    )
    const sorted = [...filtered].sort((a, b) =>
      a.misingName.localeCompare(b.misingName, 'en', { sensitivity: 'base' })
    )
    return sortDir === 'asc' ? sorted : sorted.reverse()
  }, [sortDir, query])

  const eyebrow = {
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    color: colors.accentPrimary,
  }

  const th = {
    textAlign: 'left',
    padding: '14px 16px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    color: colors.accentPrimary,
    whiteSpace: 'nowrap',
  }

  const td = {
    padding: '14px 16px',
    fontSize: '14px',
    color: colors.text,
    borderTop: `1px solid ${colors.border}`,
    verticalAlign: 'middle',
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px clamp(20px, 5vw, 40px) 64px' }}>
      {/* Page intro */}
      <section style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <Link
            to="/genealogy"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '13px',
              fontWeight: '600',
              color: colors.accentPrimary,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={14} />
            Mythological Genealogy
          </Link>
          <span style={{ color: colors.textTertiary, fontSize: '13px' }}>/</span>
          <span style={eyebrow}>Opín Amin</span>
        </div>

        <h1 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '0 0 10px', color: colors.text }}>
          Mising Opín Amin (Clans)
        </h1>
        <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', maxWidth: '760px', margin: '0 0 16px' }}>
          Mising Opín (clan) names are often spelled in multiple ways when written in English or Assamese scripts,
          since standard writing commonly omits characters such as é, í, and (:). Browse standard Mising spellings
          alongside their common spellings used in writing, IPA, pronunciation audio, and individual clan genealogy pages.
        </p>

        <div style={{
          ...cardBase,
          padding: '12px 16px',
          borderLeft: `3px solid ${colors.accentPrimary}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          fontSize: '13px',
          color: colors.textSecondary,
        }}>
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
        <GenealogySidebar />

        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Search & Sort controls */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', flex: '1 1 320px' }}>
              <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '360px' }}>
                <Search size={16} color={colors.textTertiary} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search clan, common spelling, or IPA…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 40px',
                    fontSize: '13px',
                    border: `1px solid ${colors.border}`,
                    borderRadius: '10px',
                    backgroundColor: colors.bgSecondary,
                    color: colors.text,
                    outline: 'none',
                    boxShadow: `0 4px 12px ${colors.shadowColor}`,
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = colors.accentPrimary }}
                  onBlur={(e) => { e.target.style.borderColor = colors.border }}
                />
              </div>

              <button
                type="button"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                className="pill-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: colors.accentPrimary,
                  backgroundColor: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '10px',
                  backdropFilter: 'blur(10px)',
                  cursor: 'pointer',
                  boxShadow: `0 4px 12px ${colors.shadowColor}`,
                  fontFamily: 'inherit',
                }}
              >
                <ArrowUpDown size={14} />
                Sort: {sortDir === 'asc' ? 'A → Z' : 'Z → A'}
              </button>
            </div>

            <span style={{ fontSize: '13px', fontWeight: '600', color: colors.textTertiary }}>
              {sortedClans.length} of {clansData.length} clans
            </span>
          </div>

          {/* Desktop table + Mobile cards */}
          {sortedClans.length === 0 ? (
            <div style={{ ...cardBase, padding: '48px 24px', textAlign: 'center', color: colors.textTertiary }}>
              No clan names matched "{query}".
            </div>
          ) : (
            <>
              <div className="clans-table-wrap" style={{ ...cardBase, padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                  <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: colors.bgTertiary }}>
                        <th style={th} scope="col">Opín Amin</th>
                        <th style={th} scope="col">Common Spellings Used in Writing</th>
                        <th style={th} scope="col">IPA</th>
                        <th style={th} scope="col">Pronunciation</th>
                        <th style={th} scope="col">Lineage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedClans.map((row) => {
                        const slug = getClanSlug(row)
                        const documented = Boolean(CLAN_GENEALOGIES[slug]?.documented)
                        return (
                          <tr
                            key={row.misingName}
                            style={{ transition: 'background-color 0.2s ease' }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.tableHover }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
                          >
                            <td style={{ ...td, fontWeight: '700' }}>
                              <Link
                                to={`/genealogy/${slug}`}
                                style={{ color: colors.text, textDecoration: 'none' }}
                              >
                                {row.misingName}
                              </Link>
                            </td>
                            <td style={{ ...td, color: colors.textSecondary }}>{row.legalSpelling}</td>
                            <td style={{
                              ...td,
                              color: colors.textSecondary,
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                            }}>
                              {row.ipa}
                            </td>
                            <td style={td}>
                              <AudioButton src={row.voice} />
                            </td>
                            <td style={td}>
                              <Link
                                to={`/genealogy/${slug}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  fontSize: '12px',
                                  fontWeight: '700',
                                  color: colors.accentPrimary,
                                  textDecoration: 'none',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {documented ? 'View tree' : 'Profile'}
                                <ArrowRight size={13} />
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile card list */}
              <div className="clans-cards" style={{ display: 'none', flexDirection: 'column', gap: '10px' }}>
                {sortedClans.map((row) => {
                  const slug = getClanSlug(row)
                  const documented = Boolean(CLAN_GENEALOGIES[slug]?.documented)
                  return (
                    <div
                      key={row.misingName}
                      className="card-interactive"
                      style={{ ...cardBase, padding: '16px' }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '12px',
                        marginBottom: '12px',
                      }}>
                        <div>
                          <Link
                            to={`/genealogy/${slug}`}
                            style={{ margin: '0 0 4px', display: 'block', fontSize: '16px', fontWeight: '700', color: colors.text, textDecoration: 'none' }}
                          >
                            {row.misingName}
                          </Link>
                          <p style={{ margin: 0, fontSize: '13px', color: colors.textSecondary }}>
                            {row.legalSpelling}
                          </p>
                        </div>
                        <span style={{
                          fontSize: '13px',
                          color: colors.textSecondary,
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}>
                          {row.ipa}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <AudioButton src={row.voice} />
                        <Link
                          to={`/genealogy/${slug}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '12px',
                            fontWeight: '700',
                            color: colors.accentPrimary,
                            textDecoration: 'none',
                          }}
                        >
                          {documented ? 'View tree' : 'Lineage page'}
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          <p style={{ fontSize: '12px', color: colors.textTertiary, marginTop: '4px' }}>
            Know a clan name that's missing, or want to submit clan genealogy records? Reach us at{' '}
            <a href="mailto:contact@misingarchives.co.in" style={{ color: colors.accentPrimary, fontWeight: '600' }}>
              contact@misingarchives.co.in
            </a>.
          </p>
        </div>
      </div>
    </div>
  )
}
