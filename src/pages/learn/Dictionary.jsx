import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search,
  X,
  BookOpen,
  Sparkles,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useDictionary } from '../../hooks/useDictionary'
import {
  DICTIONARY_CATEGORIES,
  MISING_SECTIONS,
  POS_FILTERS,
  getMatchBadgeLabel,
  getMisingVariants,
  misingPlain,
} from '../../lib/dictionarySearch'

const PAGE_SIZE = 40
const QUICK_CHARS = ['é', 'í', ':', '–']
const EXAMPLE_SEARCHES = ['Menam', 'Line', 'Lvnc', 'beloved', 'Do:nyi', 'river']

function formatCategoryLabel(cat) {
  const found = DICTIONARY_CATEGORIES.find((c) => c.id === cat)
  return found ? found.label : cat
}

function EntryDetailModal({ entry, onClose, onSelectWord, fetchSuggestions }) {
  const { colors, isDarkMode } = useTheme()
  const [copied, setCopied] = useState(false)
  const [related, setRelated] = useState([])

  useEffect(() => {
    if (!entry) return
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
  }, [entry, onClose])

  useEffect(() => {
    if (!entry) return
    let cancelled = false
    fetchSuggestions(entry.word, 'mising', 7).then((items) => {
      if (cancelled) return
      setRelated(items.filter((item) => item.id !== entry.id).slice(0, 6))
    })
    return () => { cancelled = true }
  }, [entry, fetchSuggestions])

  if (!entry) return null

  const variants = getMisingVariants(entry.word)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(entry.word)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div
      className="modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label={`Dictionary entry for ${entry.word}`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: isDarkMode ? 'rgba(15, 14, 12, 0.85)' : 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
    >
      <div
        className="modal-panel-enter"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          maxHeight: '88vh',
          overflowY: 'auto',
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '16px',
          padding: '28px',
          boxShadow: `0 24px 60px ${colors.shadowColor}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: colors.accentPrimary }}>
                {entry.word}
              </h2>
              {entry.pos && (
                <span style={{
                  padding: '4px 10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  backgroundColor: colors.accentLight,
                  color: colors.accentPrimary,
                }}>
                  {entry.pos}
                </span>
              )}
              <button
                onClick={handleCopy}
                title="Copy word"
                className="pill-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  fontSize: '12px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: 'transparent',
                  color: colors.textSecondary,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {copied ? <Check size={13} color={colors.accentPrimary} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '12px', color: colors.textTertiary }}>
              {formatCategoryLabel(entry.category)}
              {entry.section ? ` · Section ${entry.section}` : ''}
              {entry.page ? ` · Page ${entry.page}` : ''}
              {entry.meta?.value != null ? ` · Value: ${entry.meta.value}` : ''}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close entry"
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

        <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: `1px solid ${colors.border}` }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textTertiary }}>
            English Definition
          </h3>
          {Array.isArray(entry.senses) && entry.senses.length > 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {entry.senses.map((sense, idx) => (
                <div key={idx} style={{ fontSize: '15px', lineHeight: '1.65', color: colors.text }}>
                  {sense.pos && (
                    <span style={{ fontWeight: '700', color: colors.accentPrimary, marginRight: '8px' }}>
                      {sense.pos}
                    </span>
                  )}
                  <span>{(sense.meanings || []).join('; ')}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: '16px', lineHeight: '1.7', color: colors.text }}>
              {entry.definition || 'No definition recorded in source.'}
            </p>
          )}
        </div>

        {variants.length > 1 && (
          <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textTertiary }}>
              Accepted Search Spellings & Keyboard Variants
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {variants.map((v) => (
                <span
                  key={v}
                  style={{
                    padding: '4px 10px',
                    fontSize: '13px',
                    fontWeight: '600',
                    borderRadius: '8px',
                    backgroundColor: colors.bg,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  }}
                >
                  {v}
                </span>
              ))}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textTertiary }}>
              Nearest & Related Mising Words
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {related.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onSelectWord(r)}
                  className="pill-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '12px',
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bg,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ fontWeight: '700', fontSize: '14px', color: colors.accentPrimary, whiteSpace: 'nowrap' }}>
                    {r.word}
                    {r.pos ? <span style={{ fontWeight: '500', fontSize: '12px', color: colors.textTertiary, marginLeft: '6px' }}>{r.pos}</span> : null}
                  </span>
                  <span style={{
                    fontSize: '13px',
                    color: colors.textSecondary,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    textAlign: 'right',
                  }}>
                    {r.definition}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Dictionary() {
  usePageTitle('Mising–English Dictionary')
  const { colors, isDarkMode } = useTheme()
  const { cardBase } = useCardStyle()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialQ = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQ)
  const [mode, setMode] = useState('both') // 'both' | 'mising' | 'english'
  const [category, setCategory] = useState('dictionary')
  const [section, setSection] = useState('all')
  const [pos, setPos] = useState('all')
  const [page, setPage] = useState(1)

  const [suggestions, setSuggestions] = useState([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  const inputRef = useRef(null)
  const searchWrapRef = useRef(null)

  const {
    results,
    totalCount,
    categoryCounts,
    loading,
    error,
    source,
    fetchSuggestions,
  } = useDictionary({
    query,
    mode,
    section,
    pos,
    category,
    page,
    pageSize: PAGE_SIZE,
  })

  // Sync ?q= query param cleanly
  useEffect(() => {
    const trimmed = query.trim()
    const current = searchParams.get('q') || ''
    if (trimmed === current) return
    const next = new URLSearchParams(searchParams)
    if (trimmed) next.set('q', trimmed)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }, [query, searchParams, setSearchParams])

  // Fetch live autocomplete + nearest Mising suggestions
  useEffect(() => {
    let cancelled = false
    const trimmed = query.trim()
    if (!trimmed) {
      setSuggestions([])
      setActiveIndex(-1)
      return
    }
    const timer = setTimeout(async () => {
      try {
        const items = await fetchSuggestions(trimmed, mode, 8)
        if (!cancelled) {
          setSuggestions(items)
          setActiveIndex(-1)
        }
      } catch {
        if (!cancelled) setSuggestions([])
      }
    }, 100)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, mode, fetchSuggestions])

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    function onDocClick(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  // Top exact/variant Mising suggestions strip (helpful when typing "Menam" -> Mé:nam & Ménam)
  const misingSuggestionPills = useMemo(() => {
    const q = query.trim()
    if (!q || suggestions.length === 0) return []
    const qPlain = misingPlain(q)
    const variants = suggestions.filter(
      (s) => s.match_type === 'exact' || s.match_type === 'variant' || misingPlain(s.word) === qPlain
    )
    if (variants.length > 0) return variants.slice(0, 6)
    return suggestions.slice(0, 5)
  }, [query, suggestions])

  const handleQueryChange = (val) => {
    setQuery(val)
    setPage(1)
    setDropdownOpen(Boolean(val.trim()))
  }

  const insertCharAtCursor = (ch) => {
    const el = inputRef.current
    if (!el) {
      handleQueryChange(query + ch)
      return
    }
    const start = el.selectionStart ?? query.length
    const end = el.selectionEnd ?? query.length
    const next = query.slice(0, start) + ch + query.slice(end)
    handleQueryChange(next)
    requestAnimationFrame(() => {
      el.focus()
      const posIdx = start + ch.length
      el.setSelectionRange(posIdx, posIdx)
    })
  }

  const handleKeyDown = (e) => {
    if (!dropdownOpen || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((idx) => (idx + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((idx) => (idx <= 0 ? suggestions.length - 1 : idx - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      const chosen = suggestions[activeIndex]
      setSelectedEntry(chosen)
      setDropdownOpen(false)
    } else if (e.key === 'Escape') {
      setDropdownOpen(false)
    }
  }

  const handleCopyWord = async (e, entry) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(entry.word)
      setCopiedId(entry.id)
      setTimeout(() => setCopiedId(null), 1400)
    } catch {
      // ignore
    }
  }

  const clearFilters = () => {
    setQuery('')
    setMode('both')
    setCategory('dictionary')
    setSection('all')
    setPos('all')
    setPage(1)
    setDropdownOpen(false)
  }

  const wrap = { maxWidth: '1400px', margin: '0 auto', padding: '0 clamp(20px, 5vw, 40px)' }

  const totalAllEntries = useMemo(() => {
    if (!categoryCounts) return null
    return Object.values(categoryCounts).reduce((a, b) => a + b, 0)
  }, [categoryCounts])

  const hasActiveFilters = Boolean(query.trim() || section !== 'all' || pos !== 'all' || category !== 'dictionary')

  return (
    <div>
      {/* Page Intro */}
      <section style={{ ...wrap, padding: '48px clamp(20px, 5vw, 40px) 0' }}>
        <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.4px', color: colors.accentPrimary }}>
          Learn
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginTop: '10px' }}>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '700', margin: 0, color: colors.text }}>
            Mising–English Dictionary
          </h1>
          {totalAllEntries != null && (
            <span style={{
              fontSize: '12px',
              fontWeight: '700',
              color: colors.accentPrimary,
              backgroundColor: colors.accentLight,
              padding: '5px 12px',
              borderRadius: '999px',
            }}>
              {totalAllEntries.toLocaleString()} entries · {source === 'supabase' ? 'Live DB' : 'Dictionary Archive'}
            </span>
          )}
        </div>
        <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', maxWidth: '720px', margin: '10px 0 0' }}>
          Search in both Mising and English. Smart Mising matching understands standard spellings alongside everyday keyboard typing—try{' '}
          <button
            type="button"
            onClick={() => handleQueryChange('Menam')}
            style={{ background: 'none', border: 'none', padding: 0, color: colors.accentPrimary, fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}
          >
            Menam
          </button>{' '}
          for <em>Mé:nam</em> &amp; <em>Ménam</em>, or{' '}
          <button
            type="button"
            onClick={() => handleQueryChange('Lvnc')}
            style={{ background: 'none', border: 'none', padding: 0, color: colors.accentPrimary, fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}
          >
            Lvnc
          </button>{' '}
          /{' '}
          <button
            type="button"
            onClick={() => handleQueryChange('Line')}
            style={{ background: 'none', border: 'none', padding: 0, color: colors.accentPrimary, fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}
          >
            Line
          </button>{' '}
          for <em>Lí:né</em>.
        </p>
      </section>

      {/* Search Console */}
      <section style={{ ...wrap, padding: '24px clamp(20px, 5vw, 40px) 0' }}>
        <div style={{ ...cardBase, padding: '20px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            {/* Search input + dropdown */}
            <div ref={searchWrapRef} style={{ position: 'relative', flex: '1 1 320px' }}>
              <Search
                size={18}
                color={colors.textTertiary}
                style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onFocus={() => { if (query.trim()) setDropdownOpen(true) }}
                onKeyDown={handleKeyDown}
                placeholder={
                  mode === 'mising'
                    ? 'Type Mising word (e.g. Menam, Lvnc, Lv:nc, Do:nyi)…'
                    : mode === 'english'
                    ? 'Search English meaning (e.g. beloved, red, river)…'
                    : 'Search Mising or English (e.g. Menam, Lvnc, beloved, red)…'
                }
                aria-label="Search Mising-English Dictionary"
                aria-expanded={dropdownOpen && suggestions.length > 0}
                style={{
                  width: '100%',
                  padding: '13px 40px 13px 44px',
                  fontSize: '15px',
                  border: `1px solid ${colors.border}`,
                  borderRadius: '12px',
                  backgroundColor: colors.bg,
                  color: colors.text,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { handleQueryChange(''); inputRef.current?.focus() }}
                  aria-label="Clear search"
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: colors.textTertiary,
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              )}

              {/* Live Autocomplete & Nearest Word Suggestions Dropdown */}
              {dropdownOpen && query.trim() && suggestions.length > 0 && (
                <div
                  className="dropdown-enter"
                  role="listbox"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    backgroundColor: colors.bgSecondary,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '12px',
                    boxShadow: `0 18px 40px ${colors.shadowColor}`,
                    zIndex: 150,
                    overflow: 'hidden',
                    maxHeight: '380px',
                    overflowY: 'auto',
                  }}
                >
                  <div style={{
                    padding: '8px 14px',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: colors.textTertiary,
                    borderBottom: `1px solid ${colors.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}>
                    <span>Nearest Suggestions</span>
                    <span>Click to inspect</span>
                  </div>
                  {suggestions.map((item, idx) => {
                    const active = idx === activeIndex
                    const badge = getMatchBadgeLabel(item.match_type)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setSelectedEntry(item)
                          setDropdownOpen(false)
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          padding: '11px 14px',
                          border: 'none',
                          borderBottom: idx < suggestions.length - 1 ? `1px solid ${colors.border}` : 'none',
                          backgroundColor: active ? colors.accentLight : 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontFamily: 'inherit',
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: '800', fontSize: '15px', color: colors.accentPrimary }}>
                              {item.word}
                            </span>
                            {item.pos && (
                              <span style={{ fontSize: '11px', fontWeight: '600', color: colors.textTertiary }}>
                                {item.pos}
                              </span>
                            )}
                            {badge && (
                              <span style={{
                                fontSize: '10px',
                                fontWeight: '700',
                                padding: '2px 6px',
                                borderRadius: '6px',
                                backgroundColor: colors.accentLight,
                                color: colors.accentPrimary,
                              }}>
                                {badge}
                              </span>
                            )}
                          </div>
                          <p style={{
                            margin: '3px 0 0',
                            fontSize: '13px',
                            color: colors.textSecondary,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}>
                            {item.definition}
                          </p>
                        </div>
                        <span style={{ fontSize: '11px', color: colors.textTertiary, whiteSpace: 'nowrap' }}>
                          {item.category !== 'dictionary' ? formatCategoryLabel(item.category) : item.section}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Search Mode Pills */}
            <div style={{
              display: 'inline-flex',
              padding: '4px',
              borderRadius: '11px',
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              gap: '4px',
            }}>
              {[
                { id: 'both', label: 'Both' },
                { id: 'mising', label: 'Mising' },
                { id: 'english', label: 'English' },
              ].map((m) => {
                const active = mode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setMode(m.id); setPage(1) }}
                    className="pill-btn"
                    style={{
                      padding: '8px 14px',
                      fontSize: '13px',
                      fontWeight: '700',
                      borderRadius: '8px',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      backgroundColor: active ? colors.accentPrimary : 'transparent',
                      color: active ? (isDarkMode ? colors.bg : '#ffffff') : colors.textSecondary,
                    }}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Mising Quick Keys + Examples */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: `1px solid ${colors.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: colors.textTertiary }}>
                Insert Mising char:
              </span>
              {QUICK_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => insertCharAtCursor(ch)}
                  className="pill-btn"
                  style={{
                    minWidth: '32px',
                    height: '28px',
                    padding: '0 8px',
                    borderRadius: '7px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bg,
                    color: colors.accentPrimary,
                    fontWeight: '800',
                    fontSize: '14px',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {ch}
                </button>
              ))}
              <span style={{ fontSize: '12px', color: colors.textTertiary, marginLeft: '4px' }}>
                Tip: <code>é</code> = e / c · <code>í</code> = i / v · <code>:</code> optional
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: colors.textTertiary }}>Try:</span>
              {EXAMPLE_SEARCHES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleQueryChange(ex)}
                  className="pill-btn"
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderRadius: '999px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bg,
                    color: colors.textSecondary,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Filters */}
      <section style={{ ...wrap, padding: '20px clamp(20px, 5vw, 40px) 0' }}>
        {/* Category Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          {DICTIONARY_CATEGORIES.map((cat) => {
            const active = category === cat.id
            const count =
              cat.id === 'all'
                ? totalAllEntries
                : categoryCounts?.[cat.id]
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id)
                  setPage(1)
                  if (cat.id !== 'dictionary' && cat.id !== 'all') setSection('all')
                }}
                className="pill-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: '700',
                  borderRadius: '10px',
                  border: `1px solid ${active ? colors.accentPrimary : colors.border}`,
                  backgroundColor: active ? colors.accentLight : colors.bgSecondary,
                  color: active ? colors.accentPrimary : colors.textSecondary,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span>{cat.label}</span>
                {count != null && (
                  <span style={{ fontSize: '11px', opacity: 0.78 }}>
                    {count.toLocaleString()}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Alphabetical Section Bar + POS Filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          {(category === 'dictionary' || category === 'all') ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center', flex: '1 1 540px' }}>
              <button
                type="button"
                onClick={() => { setSection('all'); setPage(1) }}
                className="pill-btn"
                style={{
                  padding: '6px 10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: `1px solid ${section === 'all' ? colors.accentPrimary : colors.border}`,
                  backgroundColor: section === 'all' ? colors.accentPrimary : colors.bgSecondary,
                  color: section === 'all' ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                All
              </button>
              {MISING_SECTIONS.map((sec) => {
                const active = section === sec
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => { setSection(sec); setPage(1) }}
                    className="pill-btn"
                    style={{
                      minWidth: '30px',
                      padding: '6px 8px',
                      fontSize: '12px',
                      fontWeight: '700',
                      borderRadius: '8px',
                      border: `1px solid ${active ? colors.accentPrimary : colors.border}`,
                      backgroundColor: active ? colors.accentPrimary : colors.bgSecondary,
                      color: active ? (isDarkMode ? colors.bg : '#fff') : colors.textSecondary,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {sec}
                  </button>
                )
              })}
            </div>
          ) : (
            <div />
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={14} color={colors.textTertiary} />
              <select
                value={pos}
                onChange={(e) => { setPos(e.target.value); setPage(1) }}
                aria-label="Filter by part of speech"
                style={{
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.bgSecondary,
                  color: colors.text,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {POS_FILTERS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="pill-btn"
                style={{
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: '700',
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.bgSecondary,
                  color: colors.accentPrimary,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Nearest Suggestions Banner (when searching) */}
      {query.trim() && misingSuggestionPills.length > 0 && (
        <section style={{ ...wrap, padding: '18px clamp(20px, 5vw, 40px) 0' }}>
          <div style={{
            padding: '12px 16px',
            borderRadius: '12px',
            backgroundColor: colors.accentLight,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '700', color: colors.accentPrimary, marginRight: '4px' }}>
              <Sparkles size={14} /> Nearest matches:
            </span>
            {misingSuggestionPills.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedEntry(s)}
                className="pill-btn"
                style={{
                  padding: '5px 11px',
                  fontSize: '12px',
                  fontWeight: '700',
                  borderRadius: '999px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.bgSecondary,
                  color: colors.text,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span style={{ color: colors.accentPrimary }}>{s.word}</span>
                {s.definition ? (
                  <span style={{ fontWeight: '500', color: colors.textSecondary, marginLeft: '6px' }}>
                    — {s.definition.length > 36 ? `${s.definition.slice(0, 36)}…` : s.definition}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Results Header + Entries List */}
      <section style={{ ...wrap, padding: '20px clamp(20px, 5vw, 40px) 60px' }}>
        {!loading && !error && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: colors.textTertiary }}>
              {totalCount === 0
                ? '0 entries found'
                : `Showing ${((page - 1) * PAGE_SIZE + 1).toLocaleString()}–${Math.min(page * PAGE_SIZE, totalCount).toLocaleString()} of ${totalCount.toLocaleString()} entries`}
            </span>
            {totalPages > 1 && (
              <span style={{ fontSize: '13px', color: colors.textTertiary }}>
                Page {page} of {totalPages}
              </span>
            )}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer" style={{ height: '126px', borderRadius: '12px', backgroundColor: colors.accentLight }} />
            ))}
          </div>
        ) : error ? (
          <div style={{ ...cardBase, padding: '32px', textAlign: 'center', color: '#c0392b' }}>
            <p style={{ margin: 0, fontSize: '14px' }}>{error}</p>
          </div>
        ) : results.length === 0 ? (
          <div style={{ ...cardBase, padding: '56px 28px', textAlign: 'center' }}>
            <BookOpen size={32} color={colors.textTertiary} style={{ marginBottom: '12px' }} />
            <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: colors.text }}>No matching entries</h3>
            <p style={{ margin: '0 0 18px', fontSize: '14px', color: colors.textSecondary, maxWidth: '480px', marginInline: 'auto' }}>
              {category !== 'all'
                ? 'Try switching to "All Entries" or clearing section/part-of-speech filters.'
                : 'Try a shorter prefix, switch search mode to "Both", or check spelling.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {category !== 'all' && (
                <button
                  type="button"
                  onClick={() => { setCategory('all'); setSection('all'); setPos('all'); setPage(1) }}
                  className="btn-fancy"
                  style={{
                    padding: '10px 18px',
                    fontSize: '13px',
                    fontWeight: '700',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: colors.accentPrimary,
                    color: isDarkMode ? colors.bg : '#fff',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Search All Entries
                </button>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="btn-ghost-fancy"
                style={{
                  padding: '10px 18px',
                  fontSize: '13px',
                  fontWeight: '700',
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.bg,
                  color: colors.text,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className="stagger-grid is-visible"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '14px',
              }}
            >
              {results.map((entry) => {
                const matchLabel = getMatchBadgeLabel(entry.match_type)
                return (
                  <article
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className="card-interactive"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedEntry(entry)
                      }
                    }}
                    style={{
                      ...cardBase,
                      padding: '18px 20px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '19px', fontWeight: '800', color: colors.accentPrimary }}>
                            {entry.word}
                          </h3>
                          {entry.pos && (
                            <span style={{
                              fontSize: '11px',
                              fontWeight: '700',
                              color: colors.textSecondary,
                              backgroundColor: colors.bg,
                              border: `1px solid ${colors.border}`,
                              padding: '2px 7px',
                              borderRadius: '6px',
                            }}>
                              {entry.pos}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleCopyWord(e, entry)}
                          title="Copy word"
                          aria-label={`Copy ${entry.word}`}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: '4px',
                            cursor: 'pointer',
                            color: copiedId === entry.id ? colors.accentPrimary : colors.textTertiary,
                            flexShrink: 0,
                          }}
                        >
                          {copiedId === entry.id ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>

                      <p style={{
                        margin: '8px 0 0',
                        fontSize: '14px',
                        lineHeight: '1.6',
                        color: colors.text,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}>
                        {entry.definition || '—'}
                      </p>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      paddingTop: '10px',
                      borderTop: `1px solid ${colors.border}`,
                      fontSize: '11px',
                      color: colors.textTertiary,
                    }}>
                      <span>
                        {entry.category !== 'dictionary'
                          ? formatCategoryLabel(entry.category)
                          : entry.section ? `Section ${entry.section}` : ''}
                        {entry.page ? ` · p. ${entry.page}` : ''}
                      </span>

                      {matchLabel ? (
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          backgroundColor: colors.accentLight,
                          color: colors.accentPrimary,
                          fontWeight: '700',
                        }}>
                          {matchLabel}
                        </span>
                      ) : (
                        <span style={{ color: colors.accentPrimary, fontWeight: '600' }}>
                          Details →
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                marginTop: '32px',
                flexWrap: 'wrap',
              }}>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="pill-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 16px',
                    fontSize: '13px',
                    fontWeight: '700',
                    borderRadius: '10px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bgSecondary,
                    color: page <= 1 ? colors.textTertiary : colors.text,
                    cursor: page <= 1 ? 'not-allowed' : 'pointer',
                    opacity: page <= 1 ? 0.5 : 1,
                    fontFamily: 'inherit',
                  }}
                >
                  <ChevronLeft size={16} /> Previous
                </button>

                <span style={{ fontSize: '13px', fontWeight: '700', color: colors.textSecondary, padding: '0 8px' }}>
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="pill-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 16px',
                    fontSize: '13px',
                    fontWeight: '700',
                    borderRadius: '10px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.bgSecondary,
                    color: page >= totalPages ? colors.textTertiary : colors.text,
                    cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                    opacity: page >= totalPages ? 0.5 : 1,
                    fontFamily: 'inherit',
                  }}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <EntryDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onSelectWord={(item) => setSelectedEntry(item)}
        fetchSuggestions={fetchSuggestions}
      />
    </div>
  )
}
