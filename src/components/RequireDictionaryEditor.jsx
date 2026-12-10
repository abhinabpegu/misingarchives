import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

function Message({ title, children }) {
  const { colors } = useTheme()
  return (
    <div style={{ maxWidth: '520px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '22px', color: colors.text, marginBottom: '10px' }}>{title}</h1>
      <div style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7' }}>{children}</div>
    </div>
  )
}

/**
 * Route guard for the Dictionary Workbench (/dictionary-admin).
 * Allows accounts with role `dictionary_editor` (or admin/editor staff).
 * Note: `dictionary_editor` accounts cannot access /manage or any other DB tables.
 */
export default function RequireDictionaryEditor({ children }) {
  const { configured, loading, session, isDictionaryEditor, signOut } = useAuth()
  const { colors } = useTheme()

  if (!configured) {
    return (
      <Message title="Dictionary workbench not configured">
        The Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
        to your environment variables and rebuild.
      </Message>
    )
  }

  if (loading) return <Message title="Loading…" />

  if (!session) return <Navigate to="/dictionary-admin/login" replace />

  if (!isDictionaryEditor) {
    return (
      <Message title="No dictionary access">
        <p style={{ margin: '0 0 16px' }}>
          This account does not have permission to edit dictionary entries.
        </p>
        <button
          onClick={signOut}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: `1px solid ${colors.border}`,
            background: colors.bgSecondary,
            color: colors.text,
            fontWeight: '700',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Sign out
        </button>
      </Message>
    )
  }

  return children
}
