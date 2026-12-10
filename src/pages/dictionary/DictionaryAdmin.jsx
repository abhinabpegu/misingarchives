import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import { useFormStyles } from '../../utils/formStyles'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useNoIndex } from '../../hooks/useNoIndex'
import {
  DICTIONARY_CATEGORIES,
  MISING_DIALECTS,
  MISING_SECTIONS,
  REPORT_TYPES,
  getSection,
  normalizePosTags,
} from '../../lib/dictionarySearch'

const PAGE_SIZE = 30
const QUICK_CHARS = ['é', 'í', ':', '–']

const EMPTY_FORM = {
  id: null,
  word: '',
  section: '',
  pos: '',
  definition: '',
  page: '',
  category: 'dictionary',
  alternative_spellings: [],
  dialect_variants: [],
}

function reportTypeLabel(type) {
  return REPORT_TYPES.find((r) => r.id === type)?.label || type
}

function EntryEditorModal({
  initialForm,
  linkedReport,
  onClose,
  onSaved,
}) {
  const { colors, isDarkMode } = useTheme()
  const { inputStyle, labelStyle, primaryBtn, ghostBtn } = useFormStyles()
  const { profile } = useAuth()

  const opaqueSurface = isDarkMode ? '#1E1C19' : '#FFFFFF'
  const opaqueInput = isDarkMode ? '#141210' : '#F5F6F8'

  const [form, setForm] = useState(initialForm)
  const [altInput, setAltInput] = useState('')
  const [dialectChoice, setDialectChoice] = useState(MISING_DIALECTS[0])
  const [dialectWord, setDialectWord] = useState('')
  const [dialectNotes, setDialectNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const wordRef = useRef(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const field = { ...inputStyle, backgroundColor: opaqueInput }

  const insertCharIntoWord = (ch) => {
    const el = wordRef.current
    const val = form.word || ''
    if (!el) {
      setForm((f) => ({ ...f, word: val + ch }))
      return
    }
    const start = el.selectionStart ?? val.length
    const end = el.selectionEnd ?? val.length
    const next = val.slice(0, start) + ch + val.slice(end)
    setForm((f) => ({ ...f, word: next }))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + ch.length, start + ch.length)
    })
  }

  const addAltSpelling = () => {
    const parts = altInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    setForm((f) => {
      const existing = new Set(f.alternative_spellings)
      for (const p of parts) existing.add(p)
      return { ...f, alternative_spellings: [...existing] }
    })
    setAltInput('')
  }

  const removeAltSpelling = (sp) => {
    setForm((f) => ({
      ...f,
      alternative_spellings: f.alternative_spellings.filter((x) => x !== sp),
    }))
  }

  const addDialectVariant = () => {
    const w = dialectWord.trim()
    if (!w) return
    setForm((f) => ({
      ...f,
      dialect_variants: [
        ...f.dialect_variants,
        { dialect: dialectChoice, word: w, notes: dialectNotes.trim() },
      ],
    }))
    setDialectWord('')
    setDialectNotes('')
  }

  const removeDialectVariant = (idx) => {
    setForm((f) => ({
      ...f,
      dialect_variants: f.dialect_variants.filter((_, i) => i !== idx),
    }))
  }

  const applySuggestionField = (kind) => {
    if (!linkedReport) return
    if (kind === 'word' && linkedReport.suggested_word) {
      setForm((f) => ({ ...f, word: linkedReport.suggested_word }))
    }
    if (kind === 'definition' && linkedReport.suggested_definition) {
      setForm((f) => ({ ...f, definition: linkedReport.suggested_definition }))
    }
    if (kind === 'alt' && linkedReport.suggested_word) {
      setForm((f) => ({
        ...f,
        alternative_spellings: [...new Set([...f.alternative_spellings, linkedReport.suggested_word])],
      }))
    }
    if (kind === 'dialect' && linkedReport.suggested_word && linkedReport.dialect) {
      setForm((f) => ({
        ...f,
        dialect_variants: [
          ...f.dialect_variants,
          { dialect: linkedReport.dialect, word: linkedReport.suggested_word, notes: '' },
        ],
      }))
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    const word = form.word.trim()
    const definition = form.definition.trim()
    if (!word) return setError('Mising headword is required.')

    const pos = form.pos.trim()
    const section = (form.section || '').trim() || getSection(word)
    const pos_tags = normalizePosTags(pos)
    const pageNum = form.page === '' || form.page == null ? null : Number(form.page)
    if (pageNum !== null && Number.isNaN(pageNum)) {
      return setError('Page number must be a valid number.')
    }

    const senses = definition
      ? [{ pos, meanings: definition.split(/;\s*/).map((m) => m.trim()).filter(Boolean) }]
      : []

    setSaving(true)

    let savedId = form.id
    if (form.id) {
      const { error: updErr } = await supabase
        .from('dictionary_entries')
        .update({
          word,
          section,
          pos,
          pos_tags,
          definition,
          senses,
          page: pageNum,
          category: form.category || 'dictionary',
          alternative_spellings: form.alternative_spellings,
          dialect_variants: form.dialect_variants,
          updated_by: profile?.id ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', form.id)

      if (updErr) {
        setSaving(false)
        return setError(updErr.message)
      }
    } else {
      const { data: maxRow } = await supabase
        .from('dictionary_entries')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1)
        .maybeSingle()

      const nextOrder = (maxRow?.sort_order ?? 8000) + 1
      const { data: inserted, error: insErr } = await supabase
        .from('dictionary_entries')
        .insert({
          sort_order: nextOrder,
          word,
          section,
          pos,
          pos_tags,
          definition,
          senses,
          page: pageNum,
          category: form.category || 'dictionary',
          alternative_spellings: form.alternative_spellings,
          dialect_variants: form.dialect_variants,
          updated_by: profile?.id ?? null,
        })
        .select('id')
        .single()

      if (insErr) {
        setSaving(false)
        return setError(insErr.message)
      }
      savedId = inserted?.id
    }

    if (linkedReport) {
      await supabase
        .from('dictionary_reports')
        .update({
          status: 'applied',
          entry_id: savedId ?? linkedReport.entry_id,
          reviewed_by: profile?.id ?? null,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', linkedReport.id)
    }

    setSaving(false)
    onSaved()
  }

  return createPortal(
    <div
      className="modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label={form.id ? `Edit ${form.word}` : 'New dictionary entry'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: isDarkMode ? 'rgba(10, 9, 8, 0.88)' : 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1200,
        padding: '16px',
      }}
    >
      <div
        className="modal-panel-enter"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '700px',
          maxHeight: 'calc(100dvh - 32px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: opaqueSurface,
          border: `1px solid ${colors.border}`,
          borderRadius: '16px',
          boxShadow: `0 24px 60px ${colors.shadowColor}`,
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          padding: '20px 26px 14px',
          borderBottom: `1px solid ${colors.border}`,
          flexShrink: 0,
        }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: colors.text }}>
            {form.id ? `Edit “${form.word}”` : 'Add Dictionary Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            style={{
              background: colors.accentLight,
              border: 'none',
              borderRadius: '10px',
              padding: '8px',
              cursor: 'pointer',
              color: colors.accentPrimary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <form
          id="dict-entry-form"
          onSubmit={handleSave}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '18px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
        {/* Linked User Report Reference Box */}
        {linkedReport && (
          <div style={{
            padding: '14px',
            borderRadius: '12px',
            backgroundColor: colors.accentLight,
            border: `1px solid ${colors.border}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px', color: colors.accentPrimary }}>
                Applying Report #{linkedReport.id} · {reportTypeLabel(linkedReport.report_type)}
              </span>
              {linkedReport.dialect && (
                <span style={{ fontSize: '11px', fontWeight: '700', color: colors.accentPrimary }}>
                  Dialect: {linkedReport.dialect}
                </span>
              )}
            </div>
            {linkedReport.suggested_word && (
              <p style={{ margin: '4px 0', fontSize: '13px', color: colors.text }}>
                <strong>Suggested word:</strong> {linkedReport.suggested_word}{' '}
                <button type="button" onClick={() => applySuggestionField('word')} style={{ ...ghostBtn, padding: '2px 8px', fontSize: '11px', marginLeft: '6px' }}>
                  Use as headword
                </button>
                <button type="button" onClick={() => applySuggestionField('alt')} style={{ ...ghostBtn, padding: '2px 8px', fontSize: '11px', marginLeft: '4px' }}>
                  + Alt spelling
                </button>
                {linkedReport.dialect && (
                  <button type="button" onClick={() => applySuggestionField('dialect')} style={{ ...ghostBtn, padding: '2px 8px', fontSize: '11px', marginLeft: '4px' }}>
                    + {linkedReport.dialect} dialect
                  </button>
                )}
              </p>
            )}
            {linkedReport.suggested_definition && (
              <p style={{ margin: '4px 0', fontSize: '13px', color: colors.text }}>
                <strong>Suggested definition:</strong> {linkedReport.suggested_definition}{' '}
                <button type="button" onClick={() => applySuggestionField('definition')} style={{ ...ghostBtn, padding: '2px 8px', fontSize: '11px', marginLeft: '6px' }}>
                  Use definition
                </button>
              </p>
            )}
            {linkedReport.notes && (
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: colors.textSecondary }}>
                <strong>Notes:</strong> {linkedReport.notes}
              </p>
            )}
          </div>
        )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
            <div>
              <label style={labelStyle} htmlFor="edit-word">Mising Headword *</label>
              <input
                ref={wordRef}
                id="edit-word"
                required
                value={form.word}
                onChange={(e) => setForm((f) => ({ ...f, word: e.target.value }))}
                placeholder="e.g. Mé:nam"
                style={field}
              />
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                {QUICK_CHARS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => insertCharIntoWord(ch)}
                    style={{
                      padding: '2px 8px',
                      fontSize: '13px',
                      fontWeight: '800',
                      borderRadius: '6px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: opaqueInput,
                      color: colors.accentPrimary,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={labelStyle} htmlFor="edit-pos">Part of Speech</label>
              <input
                id="edit-pos"
                value={form.pos}
                onChange={(e) => setForm((f) => ({ ...f, pos: e.target.value }))}
                placeholder="e.g. adj., n., v."
                style={field}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="edit-category">Collection</label>
              <select
                id="edit-category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                style={field}
              >
                {DICTIONARY_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle} htmlFor="edit-section">Section (auto if blank)</label>
              <select
                id="edit-section"
                value={form.section}
                onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
                style={field}
              >
                <option value="">Auto ({getSection(form.word) || '—'})</option>
                {MISING_SECTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle} htmlFor="edit-page">Source Page (optional)</label>
              <input
                id="edit-page"
                type="number"
                value={form.page}
                onChange={(e) => setForm((f) => ({ ...f, page: e.target.value }))}
                placeholder="e.g. 145"
                style={field}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle} htmlFor="edit-def">English Definition</label>
            <textarea
              id="edit-def"
              rows={3}
              value={form.definition}
              onChange={(e) => setForm((f) => ({ ...f, definition: e.target.value }))}
              placeholder="e.g. beloved."
              style={{ ...field, resize: 'vertical' }}
            />
          </div>

          {/* Alternative Spellings */}
          <div style={{ padding: '14px', borderRadius: '12px', border: `1px solid ${colors.border}`, backgroundColor: opaqueInput }}>
            <label style={labelStyle}>Alternative Spellings</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={altInput}
                onChange={(e) => setAltInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addAltSpelling()
                  }
                }}
                placeholder="Add spelling (e.g. Mishing, Po:rag)…"
                style={{ ...field, backgroundColor: opaqueSurface, flex: '1 1 200px' }}
              />
              <button type="button" onClick={addAltSpelling} style={ghostBtn}>
                <Plus size={14} /> Add Spelling
              </button>
            </div>
            {form.alternative_spellings.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                {form.alternative_spellings.map((sp) => (
                  <span
                    key={sp}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      backgroundColor: opaqueSurface,
                      border: `1px solid ${colors.border}`,
                      fontSize: '13px',
                      fontWeight: '700',
                      color: colors.accentPrimary,
                    }}
                  >
                    {sp}
                    <button
                      type="button"
                      onClick={() => removeAltSpelling(sp)}
                      aria-label={`Remove ${sp}`}
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: colors.textTertiary, display: 'flex' }}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Dialect Variants */}
          <div style={{ padding: '14px', borderRadius: '12px', border: `1px solid ${colors.border}`, backgroundColor: opaqueInput }}>
            <label style={labelStyle}>
              Dialect Alternatives ({MISING_DIALECTS.join(', ')})
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <select
                value={dialectChoice}
                onChange={(e) => setDialectChoice(e.target.value)}
                style={{ ...field, backgroundColor: opaqueSurface, flex: '0 1 140px' }}
              >
                {MISING_DIALECTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input
                type="text"
                value={dialectWord}
                onChange={(e) => setDialectWord(e.target.value)}
                placeholder="Dialect word…"
                style={{ ...field, backgroundColor: opaqueSurface, flex: '1 1 150px' }}
              />
              <input
                type="text"
                value={dialectNotes}
                onChange={(e) => setDialectNotes(e.target.value)}
                placeholder="Notes (optional)"
                style={{ ...field, backgroundColor: opaqueSurface, flex: '1 1 140px' }}
              />
              <button type="button" onClick={addDialectVariant} style={ghostBtn}>
                <Plus size={14} /> Add
              </button>
            </div>

            {form.dialect_variants.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                {form.dialect_variants.map((dv, idx) => (
                  <div
                    key={`${dv.dialect}-${dv.word}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: opaqueSurface,
                      border: `1px solid ${colors.border}`,
                      fontSize: '13px',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: '700', color: colors.accentPrimary }}>{dv.dialect}:</span>{' '}
                      <span style={{ fontWeight: '700', color: colors.text }}>{dv.word}</span>
                      {dv.notes ? <span style={{ color: colors.textTertiary, marginLeft: '6px' }}>({dv.notes})</span> : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDialectVariant(idx)}
                      aria-label="Remove dialect word"
                      style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: colors.textTertiary, display: 'flex' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </form>

        <div style={{
          padding: '14px 26px 18px',
          borderTop: `1px solid ${colors.border}`,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          backgroundColor: opaqueSurface,
        }}>
          {error && <p style={{ margin: 0, fontSize: '13px', color: '#e74c3c' }}>{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={onClose} style={ghostBtn}>Cancel</button>
            <button type="submit" form="dict-entry-form" disabled={saving} style={{ ...primaryBtn, opacity: saving ? 0.7 : 1 }}>
              <Check size={15} />
              {saving ? 'Saving…' : form.id ? 'Save Changes' : 'Create Entry'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function DictionaryAdmin() {
  usePageTitle('Dictionary Workbench')
  useNoIndex()
  const { colors, isDarkMode } = useTheme()
  const { cardBase } = useCardStyle()
  const { inputStyle, primaryBtn, ghostBtn } = useFormStyles()
  const { profile, signOut } = useAuth()

  const [tab, setTab] = useState('reports') // 'reports' | 'entries'

  // Reports state
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportFilter, setReportFilter] = useState('pending') // 'pending' | 'applied' | 'reviewed' | 'dismissed' | 'all'
  const [reportError, setReportError] = useState('')

  // Entries state
  const [entries, setEntries] = useState([])
  const [entriesTotal, setEntriesTotal] = useState(0)
  const [entriesLoading, setEntriesLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [entriesError, setEntriesError] = useState('')

  // Editor modal state
  const [editorState, setEditorState] = useState(null) // { form, linkedReport }
  const [notice, setNotice] = useState('')

  const loadReports = useCallback(async () => {
    setReportsLoading(true)
    setReportError('')
    const { data, error } = await supabase
      .from('dictionary_reports')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) setReportError('Could not load reports: ' + error.message)
    else setReports(data || [])
    setReportsLoading(false)
  }, [])

  const loadEntries = useCallback(async () => {
    setEntriesLoading(true)
    setEntriesError('')
    const { data, error } = await supabase.rpc('search_dictionary', {
      p_query: query.trim(),
      p_mode: 'both',
      p_section: null,
      p_pos: null,
      p_category: category,
      p_limit: PAGE_SIZE,
      p_offset: (page - 1) * PAGE_SIZE,
    })
    if (error) {
      setEntriesError('Could not load entries: ' + error.message)
      setEntries([])
      setEntriesTotal(0)
    } else {
      setEntries(data || [])
      setEntriesTotal(data && data.length > 0 ? Number(data[0].total_count) : 0)
    }
    setEntriesLoading(false)
  }, [query, category, page])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEntries()
    }, query.trim() ? 140 : 0)
    return () => clearTimeout(timer)
  }, [loadEntries, query])

  const filteredReports = reports.filter((r) =>
    reportFilter === 'all' ? true : r.status === reportFilter
  )

  const pendingCount = reports.filter((r) => r.status === 'pending').length

  const updateReportStatus = async (report, status) => {
    const { error } = await supabase
      .from('dictionary_reports')
      .update({
        status,
        reviewed_by: profile?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', report.id)
    if (error) setReportError(error.message)
    else {
      setNotice(`Report #${report.id} marked as ${status}.`)
      loadReports()
    }
  }

  const openEditEntry = (entry, linkedReport = null) => {
    setEditorState({
      form: {
        id: entry.id,
        word: entry.word || '',
        section: entry.section || '',
        pos: entry.pos || '',
        definition: entry.definition || '',
        page: entry.page ?? '',
        category: entry.category || 'dictionary',
        alternative_spellings: Array.isArray(entry.alternative_spellings) ? entry.alternative_spellings : [],
        dialect_variants: Array.isArray(entry.dialect_variants) ? entry.dialect_variants : [],
      },
      linkedReport,
    })
  }

  const openNewEntry = (linkedReport = null) => {
    const prefill = { ...EMPTY_FORM }
    if (linkedReport) {
      prefill.word = linkedReport.suggested_word || ''
      prefill.definition = linkedReport.suggested_definition || ''
      if (linkedReport.dialect && linkedReport.suggested_word) {
        prefill.dialect_variants = [
          { dialect: linkedReport.dialect, word: linkedReport.suggested_word, notes: '' },
        ]
      }
    }
    setEditorState({ form: prefill, linkedReport })
  }

  const handleApplyReport = async (report) => {
    if (report.entry_id) {
      const { data, error } = await supabase
        .from('dictionary_entries')
        .select('*')
        .eq('id', report.entry_id)
        .maybeSingle()
      if (error || !data) {
        setReportError('Linked dictionary entry was not found; you can create a new entry instead.')
        openNewEntry(report)
        return
      }
      openEditEntry(data, report)
    } else {
      openNewEntry(report)
    }
  }

  const handleDeleteEntry = async (entry) => {
    if (!window.confirm(`Delete “${entry.word}” permanently?`)) return
    const { error } = await supabase
      .from('dictionary_entries')
      .delete()
      .eq('id', entry.id)
    if (error) setEntriesError(error.message)
    else {
      setNotice(`Deleted “${entry.word}”.`)
      loadEntries()
    }
  }

  const totalPages = Math.max(1, Math.ceil(entriesTotal / PAGE_SIZE))

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '40px clamp(20px, 5vw, 40px) 80px' }}>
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
          marginBottom: '18px',
        }}
      >
        <ArrowLeft size={15} /> Public Dictionary
      </Link>

      {/* Account Profile Header */}
      <div style={{ ...cardBase, padding: '22px 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.2px', color: colors.accentPrimary }}>
              <ShieldCheck size={14} /> Dictionary Editor Account
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '6px 0 4px', color: colors.text }}>
              {profile?.display_name || profile?.email || 'Dictionary Workbench'}
            </h1>
            <p style={{ margin: 0, fontSize: '13px', color: colors.textTertiary }}>
              Signed in as {profile?.email} · Role: <strong>{profile?.role}</strong> (scoped strictly to Mising Dictionary &amp; Reports)
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" onClick={() => openNewEntry(null)} style={primaryBtn}>
              <Plus size={15} /> Add Word
            </button>
            <button type="button" onClick={signOut} style={ghostBtn}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {/* Profile Stats Row */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '18px',
          paddingTop: '16px',
          borderTop: `1px solid ${colors.border}`,
        }}>
          <div style={{ padding: '8px 14px', borderRadius: '10px', backgroundColor: colors.bg, border: `1px solid ${colors.border}`, fontSize: '13px' }}>
            <strong style={{ color: colors.accentPrimary }}>{pendingCount}</strong>{' '}
            <span style={{ color: colors.textSecondary }}>pending reports in your inbox</span>
          </div>
          <div style={{ padding: '8px 14px', borderRadius: '10px', backgroundColor: colors.bg, border: `1px solid ${colors.border}`, fontSize: '13px' }}>
            <strong style={{ color: colors.text }}>{reports.length}</strong>{' '}
            <span style={{ color: colors.textSecondary }}>total reports received</span>
          </div>
          <div style={{ padding: '8px 14px', borderRadius: '10px', backgroundColor: colors.bg, border: `1px solid ${colors.border}`, fontSize: '13px' }}>
            <strong style={{ color: colors.text }}>{entriesTotal.toLocaleString()}</strong>{' '}
            <span style={{ color: colors.textSecondary }}>matching dictionary entries</span>
          </div>
        </div>
      </div>

      {notice && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '10px',
          backgroundColor: colors.accentLight,
          color: colors.accentPrimary,
          fontSize: '13px',
          fontWeight: '700',
          marginBottom: '18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.accentPrimary }}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Workspace Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setTab('reports')}
          className="pill-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '700',
            borderRadius: '10px',
            border: `1px solid ${tab === 'reports' ? colors.accentPrimary : colors.border}`,
            backgroundColor: tab === 'reports' ? colors.accentPrimary : colors.bgSecondary,
            color: tab === 'reports' ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <Flag size={15} />
          Reports &amp; Suggestions
          {pendingCount > 0 && (
            <span style={{
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '11px',
              backgroundColor: tab === 'reports' ? 'rgba(255,255,255,0.2)' : colors.accentLight,
              color: tab === 'reports' ? (isDarkMode ? colors.bg : '#fff') : colors.accentPrimary,
            }}>
              {pendingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('entries')}
          className="pill-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '700',
            borderRadius: '10px',
            border: `1px solid ${tab === 'entries' ? colors.accentPrimary : colors.border}`,
            backgroundColor: tab === 'entries' ? colors.accentPrimary : colors.bgSecondary,
            color: tab === 'entries' ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <BookOpen size={15} />
          Manage Dictionary Entries
        </button>
      </div>

      {/* TAB 1: REPORTS & SUGGESTIONS */}
      {tab === 'reports' && (
        <div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {['pending', 'applied', 'reviewed', 'dismissed', 'all'].map((st) => {
              const active = reportFilter === st
              const count = st === 'all' ? reports.length : reports.filter((r) => r.status === st).length
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setReportFilter(st)}
                  className="pill-btn"
                  style={{
                    padding: '7px 12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    textTransform: 'capitalize',
                    borderRadius: '8px',
                    border: `1px solid ${active ? colors.accentPrimary : colors.border}`,
                    backgroundColor: active ? colors.accentLight : colors.bgSecondary,
                    color: active ? colors.accentPrimary : colors.textSecondary,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {st} ({count})
                </button>
              )
            })}
          </div>

          {reportError && <p style={{ color: '#e74c3c', fontSize: '13px' }}>{reportError}</p>}

          {reportsLoading ? (
            <p style={{ color: colors.textTertiary, fontSize: '14px' }}>Loading reports…</p>
          ) : filteredReports.length === 0 ? (
            <div style={{ ...cardBase, padding: '48px 24px', textAlign: 'center', color: colors.textTertiary }}>
              <p style={{ margin: 0, fontSize: '14px' }}>No {reportFilter === 'all' ? '' : reportFilter} reports right now.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredReports.map((r) => (
                <div key={r.id} style={{ ...cardBase, padding: '18px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{
                          padding: '3px 9px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          backgroundColor: colors.accentLight,
                          color: colors.accentPrimary,
                        }}>
                          {reportTypeLabel(r.report_type)}
                        </span>
                        <span style={{
                          padding: '3px 9px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'capitalize',
                          backgroundColor: colors.bg,
                          border: `1px solid ${colors.border}`,
                          color: colors.textSecondary,
                        }}>
                          {r.status}
                        </span>
                        {r.dialect && (
                          <span style={{
                            padding: '3px 9px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '700',
                            backgroundColor: colors.bg,
                            border: `1px solid ${colors.border}`,
                            color: colors.accentPrimary,
                          }}>
                            Dialect: {r.dialect}
                          </span>
                        )}
                      </div>

                      <h3 style={{ margin: '10px 0 4px', fontSize: '18px', fontWeight: '800', color: colors.text }}>
                        {r.entry_word ? `Entry: ${r.entry_word}` : 'New word suggestion'}
                        {r.suggested_word && r.suggested_word !== r.entry_word && (
                          <span style={{ color: colors.accentPrimary, marginLeft: '10px' }}>
                            → {r.suggested_word}
                          </span>
                        )}
                      </h3>
                    </div>

                    <span style={{ fontSize: '12px', color: colors.textTertiary }}>
                      {new Date(r.created_at).toLocaleDateString()}
                      {r.reporter_name ? ` · by ${r.reporter_name}` : ''}
                    </span>
                  </div>

                  {r.suggested_definition && (
                    <p style={{ margin: '8px 0 0', fontSize: '14px', color: colors.text }}>
                      <strong>Suggested meaning:</strong> {r.suggested_definition}
                    </p>
                  )}
                  {r.notes && (
                    <p style={{ margin: '6px 0 0', fontSize: '13px', color: colors.textSecondary, lineHeight: '1.6' }}>
                      <strong>Notes:</strong> {r.notes}
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px', paddingTop: '12px', borderTop: `1px solid ${colors.border}` }}>
                    <button
                      type="button"
                      onClick={() => handleApplyReport(r)}
                      style={primaryBtn}
                    >
                      <Pencil size={13} />
                      {r.entry_id ? 'Apply & Edit Entry' : 'Create Entry from Report'}
                    </button>
                    {r.status === 'pending' && (
                      <>
                        <button type="button" onClick={() => updateReportStatus(r, 'reviewed')} style={ghostBtn}>
                          <Check size={13} /> Mark Reviewed
                        </button>
                        <button type="button" onClick={() => updateReportStatus(r, 'dismissed')} style={ghostBtn}>
                          <X size={13} /> Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANAGE DICTIONARY ENTRIES */}
      {tab === 'entries' && (
        <div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '18px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <Search size={16} color={colors.textTertiary} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                placeholder="Search Mising word, dialect, or English definition…"
                style={{ ...inputStyle, paddingLeft: '40px', backgroundColor: colors.bgSecondary }}
              />
            </div>

            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1) }}
              style={{ ...inputStyle, width: 'auto', backgroundColor: colors.bgSecondary }}
            >
              {DICTIONARY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {entriesError && <p style={{ color: '#e74c3c', fontSize: '13px' }}>{entriesError}</p>}

          {entriesLoading ? (
            <p style={{ color: colors.textTertiary, fontSize: '14px' }}>Loading entries…</p>
          ) : entries.length === 0 ? (
            <div style={{ ...cardBase, padding: '48px 24px', textAlign: 'center', color: colors.textTertiary }}>
              <p style={{ margin: 0, fontSize: '14px' }}>No matching entries.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {entries.map((entry) => {
                  const altSpellings = Array.isArray(entry.alternative_spellings) ? entry.alternative_spellings : []
                  const dialectVariants = Array.isArray(entry.dialect_variants) ? entry.dialect_variants : []
                  return (
                    <div
                      key={entry.id}
                      style={{
                        ...cardBase,
                        padding: '16px 18px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '16px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ flex: '1 1 420px', minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '17px', color: colors.accentPrimary }}>{entry.word}</strong>
                          {entry.pos && (
                            <span style={{ fontSize: '11px', fontWeight: '700', color: colors.textTertiary }}>
                              {entry.pos}
                            </span>
                          )}
                          <span style={{ fontSize: '11px', color: colors.textTertiary }}>
                            {entry.category}{entry.page ? ` · p. ${entry.page}` : ''}
                          </span>
                        </div>

                        <p style={{ margin: '6px 0 0', fontSize: '13px', color: colors.text, lineHeight: '1.55' }}>
                          {entry.definition || '—'}
                        </p>

                        {(altSpellings.length > 0 || dialectVariants.length > 0) && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                            {altSpellings.map((sp) => (
                              <span key={sp} style={{ fontSize: '11px', padding: '2px 7px', borderRadius: '6px', backgroundColor: colors.bg, border: `1px solid ${colors.border}`, color: colors.textSecondary }}>
                                Alt: {sp}
                              </span>
                            ))}
                            {dialectVariants.map((dv, idx) => (
                              <span key={`${dv.dialect}-${idx}`} style={{ fontSize: '11px', padding: '2px 7px', borderRadius: '6px', backgroundColor: colors.accentLight, color: colors.accentPrimary, fontWeight: '700' }}>
                                {dv.dialect}: {dv.word}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                        <button type="button" onClick={() => openEditEntry(entry, null)} style={ghostBtn}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry)}
                          aria-label={`Delete ${entry.word}`}
                          style={{ ...ghostBtn, color: '#e74c3c' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    style={{ ...ghostBtn, opacity: page <= 1 ? 0.5 : 1 }}
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <span style={{ fontSize: '13px', color: colors.textSecondary, fontWeight: '700' }}>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    style={{ ...ghostBtn, opacity: page >= totalPages ? 0.5 : 1 }}
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {editorState && (
        <EntryEditorModal
          initialForm={editorState.form}
          linkedReport={editorState.linkedReport}
          onClose={() => setEditorState(null)}
          onSaved={() => {
            const wasReport = editorState.linkedReport
            const savedWord = editorState.form.word
            setEditorState(null)
            setNotice(
              wasReport
                ? `Saved changes and marked report #${wasReport.id} as applied.`
                : `Saved dictionary entry${savedWord ? ` “${savedWord}”` : ''}.`
            )
            loadReports()
            loadEntries()
          }}
        />
      )}
    </div>
  )
}
