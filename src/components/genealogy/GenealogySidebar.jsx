import React, { useState, useMemo } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { GitBranch, ChevronDown, Search, ArrowRight } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { clansData } from '../../data/learn/clans'
import {
  SIDEBAR_FEATURED_SLUGS,
  CLAN_GENEALOGIES,
  getClanSlug,
  findClanBySlug,
} from '../../data/genealogy'

export default function GenealogySidebar({ activeClanSlug = null }) {
  const { colors, isDarkMode } = useTheme()
  const navigate = useNavigate()
  const [moreOpen, setMoreOpen] = useState(false)
  const [clanQuery, setClanQuery] = useState('')

  const featuredClans = useMemo(() => {
    return SIDEBAR_FEATURED_SLUGS.map((slug) => findClanBySlug(slug)).filter(Boolean)
  }, [])

  const otherClans = useMemo(() => {
    const featuredSet = new Set(SIDEBAR_FEATURED_SLUGS)
    const q = clanQuery.trim().toLowerCase()
    return clansData
      .filter((c) => !featuredSet.has(getClanSlug(c)))
      .filter(
        (c) =>
          !q ||
          c.misingName.toLowerCase().includes(q) ||
          c.legalSpelling.toLowerCase().includes(q)
      )
      .sort((a, b) => a.misingName.localeCompare(b.misingName, 'en', { sensitivity: 'base' }))
  }, [clanQuery])

  const itemStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    padding: '10px 12px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: isActive ? '700' : '600',
    color: isActive ? colors.accentPrimary : colors.textSecondary,
    backgroundColor: isActive ? colors.accentLight : 'transparent',
    border: `1px solid ${isActive ? colors.borderHover : 'transparent'}`,
    textDecoration: 'none',
    transition: 'background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease',
  })

  return (
    <aside
      aria-label="Genealogy navigation"
      className="genealogy-sidebar"
      style={{
        backgroundColor: colors.bgSecondary,
        border: `1px solid ${colors.border}`,
        borderRadius: '14px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        padding: '4px 6px 8px',
        fontSize: '11px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '1.1px',
        color: colors.textTertiary,
      }}>
        <GitBranch size={13} color={colors.accentPrimary} />
        <span>Lineages</span>
      </div>

      {/* Primary links matching the diagram sidebar */}
      <div className="genealogy-sidebar-primary" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <NavLink to="/genealogy" end style={({ isActive }) => itemStyle(isActive)}>
          {({ isActive }) => (
            <>
              <span>Mythological</span>
              {isActive && <ArrowRight size={14} />}
            </>
          )}
        </NavLink>

        <NavLink to="/genealogy/clans" end style={({ isActive }) => itemStyle(isActive)}>
          {({ isActive }) => (
            <>
              <span>All Clans ({clansData.length})</span>
              {isActive && <ArrowRight size={14} />}
            </>
          )}
        </NavLink>

        {featuredClans.map((clan) => {
          const slug = getClanSlug(clan)
          const isDocumented = Boolean(CLAN_GENEALOGIES[slug]?.documented)
          return (
            <NavLink
              key={slug}
              to={`/genealogy/${slug}`}
              data-documented={isDocumented ? 'true' : undefined}
              style={({ isActive }) => {
                if (isDocumented) {
                  return {
                    ...itemStyle(isActive),
                    fontWeight: '700',
                    color: isActive ? colors.accentPrimary : colors.text,
                    backgroundColor: isActive ? colors.accentLight : colors.bg,
                    border: `1px solid ${isActive ? colors.accentPrimary : colors.borderHover}`,
                  }
                }
                return itemStyle(isActive)
              }}
            >
              {({ isActive }) => (
                <>
                  <span>{clan.misingName}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    {isDocumented && (
                      <span
                        title="Documented interactive lineage tree"
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          lineHeight: 1,
                          letterSpacing: '0.3px',
                          textTransform: 'uppercase',
                          padding: '3px 6px',
                          borderRadius: '999px',
                          backgroundColor: isActive ? colors.accentPrimary : colors.accentLight,
                          color: isActive ? (isDarkMode ? colors.bg : '#fff') : colors.accentPrimary,
                        }}
                      >
                        Tree
                      </span>
                    )}
                    {isActive && <ArrowRight size={14} />}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}

        {/* If the active clan isn't one of the featured shortcuts, show it directly */}
        {activeClanSlug &&
          !SIDEBAR_FEATURED_SLUGS.includes(activeClanSlug) &&
          (() => {
            const activeClan = findClanBySlug(activeClanSlug)
            if (!activeClan) return null
            return (
              <NavLink
                to={`/genealogy/${getClanSlug(activeClan)}`}
                style={({ isActive }) => itemStyle(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <span>{activeClan.misingName}</span>
                    {isActive && <ArrowRight size={14} />}
                  </>
                )}
              </NavLink>
            )
          })()}
      </div>

      {/* Expandable "More clans (etc.)" */}
      <div style={{ borderTop: `1px solid ${colors.border}`, marginTop: '6px', paddingTop: '8px' }}>
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-expanded={moreOpen}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '8px 10px',
            background: 'none',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '12px',
            fontWeight: '700',
            color: colors.textSecondary,
          }}
        >
          <span>More clans ({otherClans.length})</span>
          <ChevronDown
            size={14}
            style={{
              transition: 'transform 0.2s ease',
              transform: moreOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>

        {moreOpen && (
          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={13}
                color={colors.textTertiary}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={clanQuery}
                onChange={(e) => setClanQuery(e.target.value)}
                placeholder="Filter clans…"
                aria-label="Filter clans"
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 30px',
                  fontSize: '12px',
                  borderRadius: '8px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.bg,
                  color: colors.text,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{
              maxHeight: '240px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              paddingRight: '2px',
            }}>
              {otherClans.length === 0 ? (
                <p style={{ margin: '8px 6px', fontSize: '12px', color: colors.textTertiary }}>
                  No matching clans.
                </p>
              ) : (
                otherClans.map((clan) => {
                  const slug = getClanSlug(clan)
                  const isActive = activeClanSlug === slug
                  return (
                    <button
                      key={clan.misingName}
                      type="button"
                      onClick={() => navigate(`/genealogy/${slug}`)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        width: '100%',
                        textAlign: 'left',
                        padding: '7px 10px',
                        borderRadius: '7px',
                        border: 'none',
                        backgroundColor: isActive ? colors.accentLight : 'transparent',
                        color: isActive ? colors.accentPrimary : colors.textSecondary,
                        fontSize: '12px',
                        fontWeight: isActive ? '700' : '500',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <span>{clan.misingName}</span>
                      <span style={{ fontSize: '11px', color: colors.textTertiary }}>
                        {clan.legalSpelling.split(',')[0].trim()}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
