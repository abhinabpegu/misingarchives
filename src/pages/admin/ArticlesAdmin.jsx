import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import { useFormStyles } from '../../utils/formStyles'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useNoIndex } from '../../hooks/useNoIndex'
import { uploadImage } from '../../utils/cloudinaryUpload'
import ImageUploadField from '../../components/admin/ImageUploadField'

const DRAFT_KEY = 'ma:article-draft'
const CATEGORIES = ['General', 'History', 'Culture', 'Language', 'Folklore', 'Community', 'Poetry', 'Research']
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/:/g, '')
  .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')
const empty = () => ({
  title: '', slug: '', category: 'General', author: '', date: today(), excerpt: '',
  cover_image_url: '', cover_credit_type: 'Photo courtesy', cover_credit: '',
  featured: false, abstract: '', keywords: '', pdf_url: '',
  source_url: '', source_label: '', content: '', published: false,
})

// Strips the styling clutter that Word and Google Docs paste in.
function clean(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,meta,link,iframe,object').forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    ;[...el.attributes].forEach((a) => {
      const keep = ['href', 'src', 'alt', 'colspan', 'rowspan'].includes(a.name)
      if (!keep || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name)
    })
    if (['SPAN', 'FONT'].includes(el.tagName) || el.id?.startsWith('docs-')) el.replaceWith(...el.childNodes)
  })
  // Google Docs wraps everything in a <b>
  const first = doc.body.firstElementChild
  if (first?.tagName === 'B' && first.querySelector('p,h1,h2,h3')) first.replaceWith(...first.childNodes)
  return doc.body.innerHTML
}

function Editor({ value, onChange }) {
  const { colors } = useTheme()
  const { ghostBtn, inputStyle } = useFormStyles()
  const ref = useRef(null)
  const range = useRef(null)
  const fileRef = useRef(null)
  const [source, setSource] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!source && ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value
  }, [value, source])

  const emit = () => onChange(ref.current.innerHTML)
  const run = (cmd, arg) => { ref.current.focus(); document.execCommand(cmd, false, arg); emit() }
  const link = () => {
    const sel = window.getSelection()
    if (!sel.rangeCount) return
    const saved = sel.getRangeAt(0).cloneRange()
    const url = window.prompt('Link address (https://…)')
    if (!url || !/^(https?:|mailto:|\/)/i.test(url)) return
    ref.current.focus(); sel.removeAllRanges(); sel.addRange(saved)
    run('createLink', url)
  }
  const pickImage = () => {
    const sel = window.getSelection()
    range.current = sel.rangeCount && ref.current.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null
    fileRef.current.click()
  }
  const addImage = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const url = await uploadImage(file, { folder: 'misingarchives/articles' })
      ref.current.focus()
      if (range.current) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(range.current) }
      run('insertImage', url)
    } catch (err) { window.alert(err.message) }
    setBusy(false)
  }
  const paste = (e) => {
    e.preventDefault()
    const html = e.clipboardData.getData('text/html')
    if (html) run('insertHTML', clean(html))
    else run('insertText', e.clipboardData.getData('text/plain'))
  }

  const tools = [
    ['Text', () => run('formatBlock', 'p')], ['Heading', () => run('formatBlock', 'h2')],
    ['Subheading', () => run('formatBlock', 'h3')], ['Bold', () => run('bold')],
    ['Italic', () => run('italic')], ['Underline', () => run('underline')],
    ['• List', () => run('insertUnorderedList')], ['1. List', () => run('insertOrderedList')],
    ['Quote', () => run('formatBlock', 'blockquote')], ['Link', link], ['Unlink', () => run('unlink')],
    [busy ? 'Uploading…' : 'Image', pickImage], ['Divider', () => run('insertHorizontalRule')],
    ['Clear format', () => run('removeFormat')], ['Undo', () => run('undo')], ['Redo', () => run('redo')],
  ]

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ position: 'sticky', top: 70, zIndex: 5, display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 0', background: colors.bg }}>
        {!source && tools.map(([label, fn]) => (
          <button type="button" key={label} style={ghostBtn} onMouseDown={(e) => e.preventDefault()} onClick={fn}>{label}</button>
        ))}
        <button type="button" style={ghostBtn} onClick={() => setSource(!source)}>{source ? 'Back to editor' : 'Edit HTML'}</button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={addImage} />
      {source ? (
        <textarea rows={20} style={{ ...inputStyle, fontFamily: 'monospace' }} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div ref={ref} contentEditable suppressContentEditableWarning onInput={emit} onPaste={paste}
          aria-label="Article body" className="article-body"
          style={{ ...inputStyle, minHeight: 360, padding: 20, '--text': colors.text, '--accent': colors.accentPrimary, '--border': colors.border, '--text-secondary': colors.textSecondary }} />
      )}
    </div>
  )
}

export default function ArticlesAdmin() {
  usePageTitle('Admin · Articles')
  useNoIndex()
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const { inputStyle, labelStyle, primaryBtn, ghostBtn, grid } = useFormStyles()
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(null)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('articles').select('*').order('date', { ascending: false })
    if (error) setMessage('Could not load articles: ' + error.message)
    else setRows(data)
  }, [])
  useEffect(() => { load() }, [load])

  // Autosave on this device, so a closed tab does not lose writing.
  useEffect(() => {
    if (!form || !dirty) return
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)) } catch { /* storage full or blocked */ }
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [form, dirty])

  const set = (k, v) => { setDirty(true); setForm((f) => ({ ...f, [k]: v })) }
  const open = (f) => { setMessage(''); setDirty(false); setForm(f) }
  const forget = () => { try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ } setForm(null); setDirty(false) }
  const openNew = () => {
    let draft = null
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)) } catch { /* ignore */ }
    open(draft && window.confirm(`Restore unsaved draft “${draft.title || 'Untitled'}”?`) ? draft : empty())
  }
  const openEdit = (r) => open(Object.fromEntries(
    Object.keys({ ...empty(), id: 0 }).map((k) => [k, k === 'keywords' ? (r.keywords || []).join(', ') : r[k] ?? ''])
  ))

  const save = async (published) => {
    const title = form.title.trim()
    const slug = slugify(form.slug || title)
    const text = form.content.replace(/<(?!img)[^>]*>|&nbsp;/g, '').trim()
    if (!title || !form.author.trim() || !slug || !form.date) return setMessage('Title, author and date are required.')
    if (published && !text) return setMessage('Write the article before publishing.')
    const plain = new DOMParser().parseFromString(form.content.replace(/></g, '> <'), 'text/html').body.textContent.trim().replace(/\s+/g, ' ')
    const { id, ...rest } = form
    const credit = form.cover_credit.trim()
    const payload = {
      ...rest, title, slug, published,
      cover_credit: credit || null,
      cover_credit_type: credit ? (form.cover_credit_type || 'Photo courtesy') : null,
      excerpt: form.excerpt.trim() || plain.slice(0, 200),
      type: form.category === 'Research' ? 'research' : null,
      keywords: form.keywords.split(',').map((k) => k.trim()).filter(Boolean),
    }
    setSaving(true)
    const { error } = id
      ? await supabase.from('articles').update(payload).eq('id', id)
      : await supabase.from('articles').insert(payload)
    setSaving(false)
    if (error) return setMessage(error.code === '23505' ? 'That page address is already used.' : error.message)
    forget()
    setMessage(published ? `Published “${title}”.` : `Saved “${title}” as a draft.`)
    load()
  }

  const remove = async (r) => {
    if (!window.confirm(`Delete “${r.title}” permanently?`)) return
    const { error } = await supabase.from('articles').delete().eq('id', r.id)
    if (error) setMessage(error.message)
    else load()
  }

  const field = (k, label, props = {}) => (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>{label}</label>
      <input style={inputStyle} value={form[k]} onChange={(e) => set(k, e.target.value)} {...props} />
    </div>
  )

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '40px 20px 80px', color: colors.text }}>
      <Link to="/manage" style={{ color: colors.textSecondary, fontSize: 13 }}>Back to dashboard</Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 20px' }}>
        <h1 style={{ fontSize: 30 }}>Articles</h1>
        {!form && <button style={primaryBtn} onClick={openNew}>New article</button>}
      </div>
      {message && <p role="status" style={{ color: colors.accentPrimary, marginBottom: 14 }}>{message}</p>}

      {form ? (
        <div>
          {field('title', 'Title *')}
          <div style={grid}>
            {field('author', 'Author *')}
            <div>
              <label style={labelStyle}>Category</label>
              <select style={inputStyle} value={form.category} onChange={(e) => set('category', e.target.value)}>
                {[...new Set([...CATEGORIES, form.category])].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            {field('date', 'Date *', { type: 'date' })}
          </div>
          {field('slug', 'Page address: /article/…', { placeholder: slugify(form.title), disabled: Boolean(form.id) })}
          {field('excerpt', 'Summary for cards (blank = first 200 characters)')}
          <ImageUploadField label="Cover image" value={form.cover_image_url} folder="misingarchives/articles" aspect={16 / 9} onChange={(u) => set('cover_image_url', u)} />
          <div style={grid}>
            <div>
              <label style={labelStyle}>Cover art credit type</label>
              <select style={inputStyle} value={form.cover_credit_type || 'Photo courtesy'} onChange={(e) => set('cover_credit_type', e.target.value)}>
                <option value="Photo courtesy">Photo courtesy</option>
                <option value="Artwork by">Artwork by</option>
              </select>
            </div>
            {field('cover_credit', 'Photo courtesy / Artwork by (optional)', { placeholder: 'Name or source (leave blank if not applicable)' })}
          </div>
          {form.category === 'Research' && <>{field('abstract', 'Abstract')}{field('keywords', 'Keywords (comma separated)')}{field('pdf_url', 'PDF link')}</>}
          <label style={labelStyle}>Article (for poetry, Shift+Enter starts a new line in a stanza)</label>
          <Editor value={form.content} onChange={(v) => set('content', v)} />
          <div style={grid}>{field('source_url', 'Source link (optional)')}{field('source_label', 'Source label')}</div>
          <label style={{ display: 'block', marginBottom: 16 }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Feature on the homepage
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button style={primaryBtn} disabled={saving} onClick={() => save(true)}>{form.published ? 'Update' : 'Publish'}</button>
            <button style={ghostBtn} disabled={saving} onClick={() => save(false)}>{form.published ? 'Unpublish' : 'Save draft'}</button>
            <button style={ghostBtn} onClick={() => { if (!dirty || window.confirm('Discard your changes?')) forget() }}>Cancel</button>
          </div>
        </div>
      ) : rows.length === 0 ? (
        <p>No articles added here yet. Choose “New article” to write one.</p>
      ) : rows.map((r) => (
        <div key={r.id} style={{ ...cardBase, padding: 14, marginBottom: 10, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <strong>{r.title}</strong>
            <div style={{ fontSize: 12, color: colors.textTertiary }}>{r.author}, {r.date}{r.published ? '' : ' (draft)'}</div>
          </div>
          <button style={ghostBtn} onClick={() => openEdit(r)}>Edit</button>
          <button style={{ ...ghostBtn, color: '#c0392b' }} onClick={() => remove(r)}>Delete</button>
        </div>
      ))}
    </div>
  )
}
