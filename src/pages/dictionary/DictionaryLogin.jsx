import React, { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, BookOpen, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useNoIndex } from '../../hooks/useNoIndex'

export default function DictionaryLogin() {
  usePageTitle('Dictionary Editor Login')
  useNoIndex()
  const { isDarkMode, colors } = useTheme()
  const { configured, session, isDictionaryEditor, loading, signIn, signOut } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && session && isDictionaryEditor) {
    return <Navigate to="/dictionary-admin" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: signInErr } = await signIn(email.trim(), password)
    setBusy(false)
    if (signInErr) setError('Invalid email or password.')
  }

  const opaqueSurface = isDarkMode ? '#1E1C19' : '#FFFFFF'

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    backgroundColor: colors.bg,
    color: colors.text,
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: '8px',
  }

  return (
    <div style={{ maxWidth: '440px', margin: '0 auto', padding: '56px clamp(20px, 5vw, 40px) 80px' }}>
      <Link
        to="/learn/dictionary"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '13px',
          fontWeight: '600',
          color: colors.textSecondary,
          textDecoration: 'none',
          marginBottom: '20px',
        }}
      >
        <ArrowLeft size={15} /> Back to Dictionary
      </Link>

      <span style={{
        display: 'block',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '1.4px',
        color: colors.accentPrimary,
      }}>
        Dictionary Workbench
      </span>
      <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '10px 0 8px', color: colors.text }}>
        Editor Sign in
      </h1>
      <p style={{ margin: '0 0 24px', fontSize: '13px', color: colors.textSecondary, lineHeight: '1.6' }}>
        Sign in with your Mising Archives dictionary account to manage entries, add dialect words, alternative spellings, and review user error reports.
      </p>

      {!configured && (
        <p style={{ fontSize: '13px', color: '#c0392b', marginBottom: '16px' }}>
          Supabase keys are not set up yet (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
        </p>
      )}

      {!loading && session && !isDictionaryEditor ? (
        <div style={{
          backgroundColor: opaqueSurface,
          border: `1px solid ${colors.border}`,
          borderRadius: '14px',
          padding: '24px',
        }}>
          <p style={{ margin: '0 0 16px', fontSize: '14px', color: colors.textSecondary, lineHeight: '1.6' }}>
            You are currently signed in with an account that does not have dictionary editor permissions.
          </p>
          <button
            type="button"
            onClick={signOut}
            style={{
              width: '100%',
              padding: '11px 16px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.bg,
              color: colors.text,
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Sign out to switch accounts
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: opaqueSurface,
            border: `1px solid ${colors.border}`,
            borderRadius: '14px',
            padding: '28px',
          }}
        >
          <div style={{ marginBottom: '18px' }}>
            <label style={labelStyle} htmlFor="dict-email">Email</label>
            <input
              id="dict-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle} htmlFor="dict-password">Password</label>
            <input
              id="dict-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          {error && <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#e74c3c' }}>{error}</p>}

          <button
            type="submit"
            disabled={busy || !configured}
            className="btn-fancy"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 16px',
              backgroundColor: colors.accentPrimary,
              color: isDarkMode ? colors.bg : '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: busy ? 'wait' : 'pointer',
              opacity: busy || !configured ? 0.7 : 1,
              fontFamily: 'inherit',
            }}
          >
            <LogIn size={15} />
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <div style={{
            marginTop: '18px',
            paddingTop: '14px',
            borderTop: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: colors.textTertiary,
          }}>
            <BookOpen size={14} />
            <span>Dictionary editor accounts are scoped exclusively to dictionary records &amp; reports.</span>
          </div>
        </form>
      )}
    </div>
  )
}
