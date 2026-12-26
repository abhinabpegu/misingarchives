import React, { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Moon, Sun, Menu, X, ChevronDown, Heart } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { donationStatus } from '../data/donations'

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/digital-book-library', label: 'Library' },
  { to: '/articles', label: 'Writings' },
  { to: '/learn/dictionary', label: 'Dictionary' },
  { to: '/genealogy', label: 'Genealogy', matchPrefix: '/genealogy' },
  { to: '/learn/mising-motifs', label: 'Motifs' },
  { to: '/shop', label: 'Shop' },
]

const MORE_LINKS = [
  { to: '/genealogy/clans', label: 'Clan Directory (Opín Amin)', desc: 'Mising clan names, IPA & audio' },
  { to: '/learn/mising-terms', label: 'Mising Terms', desc: 'Everyday Mising vocabulary' },
  { to: '/about', label: 'About', desc: 'Our mission & story' },
  { to: '/contact', label: 'Contact', desc: 'Submit work or get in touch' },
  { to: '/donations', label: 'Donations', desc: 'Community funding & transparency' },
  { to: '/notices', label: 'Notices Archive', desc: 'Past calls, internships & announcements' },
]

export default function Header() {
  const { isDarkMode, setIsDarkMode, colors } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const moreRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  const isMoreActive = MORE_LINKS.some((link) => location.pathname === link.to)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function handleClickOutside(e) {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false)
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setMoreOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const goToSupport = () => {
    setMenuOpen(false)
    if (location.pathname === '/') {
      document.getElementById('support')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        document.getElementById('support')?.scrollIntoView({ behavior: 'smooth' })
      }, 200)
    }
  }

  const isLinkActive = (item, routerActive) => {
    if (item.matchPrefix) {
      return location.pathname.startsWith(item.matchPrefix) && location.pathname !== '/genealogy/clans'
        ? true
        : location.pathname.startsWith(item.matchPrefix)
    }
    return routerActive
  }

  const navLinkClass = (item) => ({ isActive }) =>
    `nav-link-fancy ${isLinkActive(item, isActive) ? 'is-active' : ''}`

  const navLinkStyle = (item) => ({ isActive }) => {
    const active = isLinkActive(item, isActive)
    return {
      color: active ? colors.accentPrimary : colors.textSecondary,
      fontWeight: active ? '700' : '600',
      fontSize: '14px',
      textDecoration: 'none',
      padding: '8px 4px',
      whiteSpace: 'nowrap',
    }
  }

  const moreButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    color: isMoreActive ? colors.accentPrimary : colors.textSecondary,
    fontWeight: isMoreActive ? '700' : '600',
    fontSize: '14px',
    padding: '8px 4px',
    whiteSpace: 'nowrap',
  }

  return (
    <header
      className={`header-glass ${scrolled ? 'is-scrolled' : ''}`}
      style={{
        borderBottom: `1px solid ${colors.border}`,
        backgroundColor: colors.bgTertiary,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}
    >
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '15px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px'
      }} className="header-inner">
        <Link to="/" onClick={() => setMenuOpen(false)} style={{
          fontSize: '21px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          margin: 0,
          color: colors.accentPrimary,
          textDecoration: 'none',
          whiteSpace: 'nowrap'
        }}>
          Mising Archives
        </Link>

        {/* Desktop nav: equal top-level visibility for all major sections */}
        <nav className="nav-links-desktop" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          flex: 1,
          justifyContent: 'center'
        }}>
          {PRIMARY_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={navLinkClass(item)}
              style={navLinkStyle(item)}
            >
              {item.label}
            </NavLink>
          ))}

          {/* More dropdown */}
          <div ref={moreRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMoreOpen((o) => !o)}
              className={`nav-link-fancy ${isMoreActive ? 'is-active' : ''}`}
              style={moreButtonStyle}
              aria-expanded={moreOpen}
              aria-haspopup="true"
            >
              More
              <ChevronDown
                size={14}
                style={{ transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)', transform: moreOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {moreOpen && (
              <div
                className="dropdown-enter"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  right: 0,
                  minWidth: '240px',
                  backgroundColor: isDarkMode ? '#1c1a17' : '#ffffff',
                  border: `1px solid ${colors.borderHover}`,
                  borderRadius: '12px',
                  boxShadow: `0 16px 36px ${colors.shadowColor}`,
                  padding: '6px',
                  zIndex: 200
                }}
              >
                {MORE_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMoreOpen(false)}
                    className="pill-btn"
                    style={({ isActive }) => ({
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      backgroundColor: isActive ? colors.accentLight : 'transparent',
                      textDecoration: 'none',
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        <span style={{
                          fontSize: '13px',
                          fontWeight: isActive ? '700' : '600',
                          color: isActive ? colors.accentPrimary : colors.text,
                        }}>
                          {link.label}
                        </span>
                        <span style={{ fontSize: '11px', color: colors.textTertiary }}>
                          {link.desc}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {!donationStatus.paused && (
            <button
              onClick={goToSupport}
              aria-label="Donate to the project"
              className="btn-fancy"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: colors.accentPrimary,
                color: isDarkMode ? colors.bg : '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: `0 4px 12px ${colors.shadowColor}`,
                whiteSpace: 'nowrap'
              }}
            >
              <Heart size={15} />
              <span className="toggle-label">Donate</span>
            </button>
          )}

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label="Toggle dark mode"
            className="btn-ghost-fancy"
            style={{
              background: colors.bgSecondary,
              border: `1px solid ${colors.border}`,
              borderRadius: '12px',
              padding: '8px 14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: colors.accentPrimary,
              fontSize: '13px',
              fontWeight: '600',
              boxShadow: `0 4px 12px ${colors.shadowColor}`
            }}
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            <span className="toggle-label">{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>

          <button
            className="menu-toggle-mobile btn-ghost-fancy"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            style={{
              display: 'none',
              background: colors.bgSecondary,
              border: `1px solid ${colors.border}`,
              borderRadius: '10px',
              padding: '8px',
              cursor: 'pointer',
              color: colors.accentPrimary
            }}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile nav drawer */}
      {menuOpen && (
        <nav className="nav-links-mobile mobile-menu-enter" style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '10px 24px 20px',
          gap: '10px',
          borderTop: `1px solid ${colors.border}`
        }}>
          <span style={{
            fontSize: '10px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: colors.textTertiary,
            paddingTop: '4px',
          }}>
            Explore
          </span>
          {PRIMARY_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              style={navLinkStyle(item)}
            >
              {item.label}
            </NavLink>
          ))}

          <span style={{
            fontSize: '10px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: colors.textTertiary,
            paddingTop: '8px',
            borderTop: `1px solid ${colors.border}`,
          }}>
            More
          </span>
          {MORE_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                color: isActive ? colors.accentPrimary : colors.textSecondary,
                fontWeight: isActive ? '700' : '600',
                fontSize: '14px',
                textDecoration: 'none',
                padding: '6px 4px',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
