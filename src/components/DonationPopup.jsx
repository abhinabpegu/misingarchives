import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Heart, X, ArrowRight } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { donationStatus, treasuryPartner } from '../data/donations'

const DISMISS_KEY = 'donationPopupDismissed_v1'
const DONATED_KEY = 'misingHasDonated'

export default function DonationPopup() {
  const { isDarkMode, colors } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [thankYouVisible, setThankYouVisible] = useState(false)

  const isInternalRoute = /^\/(manage|artisan|admin|dictionary-admin)/.test(location.pathname)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('donated') !== 'true') return

    try {
      localStorage.setItem(DONATED_KEY, 'true')
    } catch {
      /* ignore storage errors */
    }
    setOpen(false)
    setThankYouVisible(true)

    params.delete('donated')
    const nextSearch = params.toString()
    navigate(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`, { replace: true })

    const hideTimer = setTimeout(() => setThankYouVisible(false), 6000)
    return () => clearTimeout(hideTimer)
  }, [location.search, location.pathname, navigate])

  useEffect(() => {
    if (isInternalRoute || donationStatus.paused) return
    try {
      if (localStorage.getItem(DONATED_KEY) === 'true') return
      if (sessionStorage.getItem(DISMISS_KEY) === 'true') return
      if (new URLSearchParams(location.search).get('donated') === 'true') return
    } catch {
      /* ignore storage errors */
    }
    const timer = setTimeout(() => setOpen(true), 1200)
    return () => clearTimeout(timer)
  }, [isInternalRoute, location.search])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') handleDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleDismiss = () => {
    setOpen(false)
    try {
      sessionStorage.setItem(DISMISS_KEY, 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleAlreadyDonated = () => {
    setOpen(false)
    try {
      localStorage.setItem(DONATED_KEY, 'true')
      sessionStorage.setItem(DISMISS_KEY, 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleDonateClick = () => {
    handleDismiss()
    if (location.pathname === '/') {
      document.getElementById('support')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        document.getElementById('support')?.scrollIntoView({ behavior: 'smooth' })
      }, 200)
    }
  }

  if (isInternalRoute || (donationStatus.paused && !thankYouVisible)) return null

  const modalBg = isDarkMode ? '#1A1815' : '#FFFFFF'
  const donateBtnBg = isDarkMode ? '#E8A89F' : '#5661B3'
  const donateBtnColor = isDarkMode ? '#141210' : '#FFFFFF'
  const donateBtnShadow = isDarkMode
    ? '0 8px 22px rgba(232, 168, 159, 0.28)'
    : '0 8px 22px rgba(86, 97, 179, 0.32)'

  return createPortal(
    <>
      {thankYouVisible && (
        <div
          role="status"
          className="modal-panel-enter"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 1300,
            maxWidth: '360px',
            padding: '14px 16px',
            borderRadius: '14px',
            backgroundColor: modalBg,
            border: `1px solid ${colors.borderHover}`,
            boxShadow: `0 16px 40px ${colors.shadowColor}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            color: colors.text,
          }}
        >
          <Heart size={18} style={{ color: colors.accentPrimary, flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '13.5px', lineHeight: '1.5', color: colors.textSecondary }}>
            <strong style={{ color: colors.text }}>Thank you for supporting Mising Archives!</strong>{' '}
            Your contribution helps keep the archive open.
          </div>
          <button
            type="button"
            onClick={() => setThankYouVisible(false)}
            aria-label="Dismiss thank you message"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: colors.textTertiary,
              padding: '2px',
              display: 'flex',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {open && (
        <div
      className="modal-backdrop-enter"
      onClick={handleDismiss}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: isDarkMode ? 'rgba(10, 9, 8, 0.76)' : 'rgba(16, 18, 28, 0.56)',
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
        aria-labelledby="donation-popup-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: modalBg,
          borderRadius: '20px',
          maxWidth: '500px',
          width: '100%',
          maxHeight: 'calc(100dvh - 32px)',
          overflow: 'auto',
          boxShadow: `0 24px 64px ${colors.shadowColor}`,
          border: `1px solid ${colors.borderHover}`,
          color: colors.text,
          padding: '26px 26px 24px',
          position: 'relative',
        }}
      >
        {/* Top row: badge + close button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '5px 11px',
              borderRadius: '999px',
              backgroundColor: colors.accentLight,
              color: colors.accentPrimary,
              fontSize: '11.5px',
              fontWeight: '700',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            <Heart size={13} />
            Community Funded · Even ₹20 Helps
          </span>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close donation popup"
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

        {/* Heading */}
        <h2
          id="donation-popup-title"
          style={{
            margin: '0 0 12px',
            fontSize: '22px',
            fontWeight: '800',
            lineHeight: '1.3',
            color: colors.text,
          }}
        >
          Help Keep Mising Archives Running
        </h2>

        {/* Body */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            fontSize: '14px',
            lineHeight: '1.65',
            color: colors.textSecondary,
          }}
        >
          <p style={{ margin: 0 }}>
            Mising Archives is an independent, community-led initiative —{' '}
            <strong style={{ color: colors.text }}>
              not backed by the government or any major organisation
            </strong>
            . Even a small contribution of <strong style={{ color: colors.text }}>₹20</strong> goes a
            long way toward keeping the site, domain, and book archival running.
          </p>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#F5F6FA',
              border: `1px solid ${colors.border}`,
              fontSize: '13px',
              lineHeight: '1.6',
              color: colors.textSecondary,
            }}
          >
            This project is run by core members of{' '}
            <a
              href={treasuryPartner.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.accentPrimary, fontWeight: '600', textDecoration: 'none' }}
            >
              {treasuryPartner.name} ({treasuryPartner.short})
            </a>
            , a newly formed, <strong style={{ color: colors.text }}>unregistered youth &amp; student union</strong>,
            and shares its treasury. Your support helps fund both Mising Archives and {treasuryPartner.short}&apos;s grassroots projects.
          </div>
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            marginTop: '20px',
          }}
        >
          <button
            type="button"
            onClick={handleDonateClick}
            className="btn-fancy"
            style={{
              flex: '1 1 180px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: donateBtnBg,
              color: donateBtnColor,
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: donateBtnShadow,
            }}
          >
            <Heart size={16} />
            Contribute ₹20 or more
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="btn-ghost-fancy"
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              border: `1px solid ${colors.border}`,
              backgroundColor: 'transparent',
              color: colors.textSecondary,
              fontSize: '13.5px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Maybe later
          </button>
        </div>

        {/* Transparency footer link */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '12.5px',
          }}
        >
          <Link
            to="/donations"
            onClick={handleDismiss}
            style={{
              color: colors.accentPrimary,
              fontWeight: '600',
              textDecoration: 'none',
            }}
          >
            See public ledger &amp; how funds are used →
          </Link>
          <button
            type="button"
            onClick={handleAlreadyDonated}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: colors.textTertiary,
              fontSize: '12.5px',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            I&apos;ve already donated
          </button>
        </div>
      </div>
    </div>
      )}
    </>,
    document.body
  )
}
