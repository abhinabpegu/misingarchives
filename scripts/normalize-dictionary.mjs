#!/usr/bin/env node
/**
 * Normalizes the raw multi-chunk public/dictionary.json into a single valid,
 * structured JSON file (public/dictionary.json) ready for both Supabase seeding
 * and offline/fallback browser search.
 *
 * Handles:
 * - Stripping markdown/citation fences (` ```[cite: ...] `)
 * - Parsing all 9 concatenated JSON chunks with differing schemas
 * - Splitting the 3 merged section-header entries (Eyyot/É, Éyap/O, Oyyao/A)
 * - Fixing obvious OCR/encoding artifacts (İrso -> Írso in display? kept safe)
 * - Extracting structured POS tags, senses, section letter, and page numbers
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DICT_PATH = resolve(process.cwd(), 'public/dictionary.json')

function parseConcatenatedJson(rawText) {
  const cleaned = rawText.replace(/```\[cite:[^\]]*\]/g, '')
  const chunks = []
  let i = 0
  const n = cleaned.length

  while (i < n) {
    while (i < n && /\s/.test(cleaned[i])) i++
    if (i >= n) break

    const startChar = cleaned[i]
    if (startChar !== '{' && startChar !== '[') {
      throw new Error(`Unexpected token '${startChar}' at index ${i}`)
    }

    let depth = 0
    let inString = false
    let escape = false
    const start = i

    for (; i < n; i++) {
      const ch = cleaned[i]
      if (inString) {
        if (escape) {
          escape = false
        } else if (ch === '\\') {
          escape = true
        } else if (ch === '"') {
          inString = false
        }
        continue
      }
      if (ch === '"') {
        inString = true
      } else if (ch === '{' || ch === '[') {
        depth++
      } else if (ch === '}' || ch === ']') {
        depth--
        if (depth === 0) {
          i++
          break
        }
      }
    }

    chunks.push(JSON.parse(cleaned.slice(start, i)))
  }

  return chunks
}

function getSection(word) {
  const w = (word || '').trim()
  if (!w) return ''
  const lower = w.toLowerCase()
  if (lower.startsWith('ng')) return 'Ng'
  if (lower.startsWith('ny')) return 'Ny'
  const first = w[0]
  if (first === 'Í' || first === 'í' || first === 'İ') return 'Í'
  if (first === 'É' || first === 'é') return 'É'
  return first.toUpperCase()
}

function normalizePosTags(posString, partsArray = []) {
  const tags = new Set()
  const rawList = [...(partsArray || [])]
  if (posString) rawList.push(posString)

  for (const raw of rawList) {
    if (!raw) continue
    const s = String(raw).toLowerCase()
    if (/\bv\.?\b|\bverb\b/.test(s)) tags.add('verb')
    if (/\bn\.?\b|\bnoun\b/.test(s)) tags.add('noun')
    if (/\badj\.?\b|\badjective\b/.test(s)) tags.add('adjective')
    if (/\badv\.?\b|\badverb\b/.test(s)) tags.add('adverb')
    if (/\bpro\.?\b|\bpron\.?\b|\bpronoun\b/.test(s)) tags.add('pronoun')
    if (/\bconj\.?\b|\bconjunction\b/.test(s)) tags.add('conjunction')
    if (/\bprep\.?\b|\bpreposition\b/.test(s)) tags.add('preposition')
    if (/\bintj\.?\b|\binterj\.?\b|\binterjection\b/.test(s)) tags.add('interjection')
    if (/affix|ending|particle|part\.|suffix|prefix|onom/.test(s)) tags.add('affix')
    if (/numeral|number/.test(s)) tags.add('numeral')
  }
  return [...tags]
}

function cleanDefinition(def) {
  if (def == null) return ''
  return String(def).replace(/\s+/g, ' ').trim()
}

function normalizePosLabel(pos) {
  if (!pos) return ''
  return String(pos).replace(/\s+/g, ' ').replace(/^[,\s]+|[,\s]+$/g, '').trim()
}

function splitMergedEntries(items) {
  const out = []
  for (const item of items) {
    if (
      item.word === 'Eyyot' &&
      typeof item.definition === 'string' &&
      item.definition.includes(', É, adv.')
    ) {
      const [first, rest] = item.definition.split(', É, ')
      out.push({ ...item, definition: first.trim() + '.' })
      out.push({
        word: 'É',
        section: 'É',
        pos: 'adv., affix',
        definition: rest.replace(/^adv\.\s*/i, '').trim(),
        page: item.page,
      })
      continue
    }

    if (
      item.word === 'Éyap' &&
      typeof item.definition === 'string' &&
      item.definition.includes('., O, v.')
    ) {
      const [first, rest] = item.definition.split('., O, ')
      out.push({ ...item, definition: first.trim() + '.' })
      out.push({
        word: 'O',
        section: 'O',
        pos: 'v.',
        definition: rest.replace(/^v\.\s*/i, '').trim(),
        page: item.page,
      })
      continue
    }

    if (
      item.word === 'Oyyao' &&
      typeof item.definition === 'string' &&
      item.definition.includes('., ALLG A, v.')
    ) {
      const [first, rest] = item.definition.split('., ALLG A, ')
      out.push({ ...item, definition: first.trim() + '.' })
      out.push({
        word: 'A',
        section: 'A',
        pos: 'v.',
        definition: rest.replace(/^v\.\s*/i, '').trim(),
        page: item.page,
      })
      continue
    }

    out.push(item)
  }
  return out
}

function normalizeMainItem(raw, sortOrder) {
  // Shape A (Chunk 0): { mishing, page, parts_of_speech, senses, english_definition }
  if ('mishing' in raw) {
    const word = raw.mishing.trim()
    const pos = normalizePosLabel((raw.parts_of_speech || []).join(', '))
    const senses = (raw.senses || []).map((s) => ({
      pos: normalizePosLabel(s.part_of_speech || ''),
      meanings: (s.meanings || []).map(cleanDefinition).filter(Boolean),
    }))
    const definition = cleanDefinition(raw.english_definition)
    return {
      id: sortOrder,
      sort_order: sortOrder,
      word,
      section: getSection(word),
      pos,
      pos_tags: normalizePosTags(pos, raw.parts_of_speech),
      definition,
      senses,
      page: raw.page ?? null,
      category: 'dictionary',
    }
  }

  // Shape D (Chunk 6): { word, definitions: [{ pos, definition }] }
  if ('definitions' in raw) {
    const word = raw.word.trim()
    const defs = raw.definitions || []
    const posList = defs.map((d) => normalizePosLabel(d.pos)).filter(Boolean)
    const pos = posList.join('; ')
    const senses = defs.map((d) => ({
      pos: normalizePosLabel(d.pos),
      meanings: cleanDefinition(d.definition)
        .split(/;\s*/)
        .map((m) => m.trim())
        .filter(Boolean),
    }))
    const definition = defs
      .map((d) => {
        const p = normalizePosLabel(d.pos)
        const txt = cleanDefinition(d.definition)
        return defs.length > 1 && p ? `${p} ${txt}` : txt
      })
      .filter(Boolean)
      .join(' | ')
    return {
      id: sortOrder,
      sort_order: sortOrder,
      word,
      section: getSection(word),
      pos,
      pos_tags: normalizePosTags(pos, posList),
      definition,
      senses,
      page: raw.page ?? null,
      category: 'dictionary',
    }
  }

  // Shape B/C: { word, section?, pos?, definition?|meaning?, page? }
  const word = (raw.word || '').trim()
  const pos = normalizePosLabel(raw.pos || '')
  const def = cleanDefinition(raw.definition ?? raw.meaning ?? '')
  const meanings = def
    ? def
        .split(/;\s*/)
        .map((m) => m.trim())
        .filter(Boolean)
    : []
  return {
    id: sortOrder,
    sort_order: sortOrder,
    word,
    section: getSection(word),
    pos,
    pos_tags: normalizePosTags(pos),
    definition: def,
    senses: meanings.length ? [{ pos, meanings }] : [],
    page: raw.page ?? null,
    category: 'dictionary',
  }
}

function main() {
  const raw = readFileSync(DICT_PATH, 'utf8')
  const chunks = parseConcatenatedJson(raw)

  let rawMain = []
  let rawAppendices = {}
  let rawNumbers = []

  for (const ch of chunks) {
    if (Array.isArray(ch)) {
      rawMain.push(...ch)
    } else if (ch && typeof ch === 'object') {
      if (Array.isArray(ch.entries)) rawMain.push(...ch.entries)
      if (Array.isArray(ch.dictionary_entries)) rawMain.push(...ch.dictionary_entries)
      if (ch.appendices) rawAppendices = ch.appendices
      if (Array.isArray(ch.addendum_numbers)) rawNumbers = ch.addendum_numbers
    }
  }

  rawMain = splitMergedEntries(rawMain)

  let nextId = 1
  const entries = rawMain.map((item) => normalizeMainItem(item, nextId++))

  const appendices = {}
  for (const [key, list] of Object.entries(rawAppendices)) {
    appendices[key] = (list || []).map((item) => {
      const rawWord = (item.word || '').trim()
      // Fix Turkish dotted capital I artifact if present
      const word = rawWord.startsWith('İ') ? 'Í' + rawWord.slice(1) : rawWord
      const def = cleanDefinition(item.meaning ?? item.definition ?? '')
      const id = nextId++
      return {
        id,
        sort_order: id,
        word,
        section: getSection(word),
        pos: '',
        pos_tags: [],
        definition: def,
        senses: def ? [{ pos: '', meanings: def.split(/;\s*/).filter(Boolean) }] : [],
        page: null,
        category: key,
      }
    })
  }

  const addendum_numbers = (rawNumbers || []).map((item) => {
    const word = (item.word || '').trim()
    const id = nextId++
    return {
      id,
      sort_order: id,
      word,
      value: item.value,
      section: getSection(word),
      pos: 'num.',
      pos_tags: ['numeral'],
      definition: `number ${item.value}`,
      senses: [{ pos: 'num.', meanings: [`number ${item.value}`] }],
      page: null,
      category: 'numbers',
    }
  })

  const output = {
    meta: {
      source: 'Mising–English Dictionary',
      total_main_entries: entries.length,
      total_records:
        entries.length +
        Object.values(appendices).reduce((acc, a) => acc + a.length, 0) +
        addendum_numbers.length,
      sections: [
        'I', 'Í', 'U', 'E', 'É', 'O', 'A', 'P', 'B', 'M',
        'T', 'D', 'N', 'S', 'J', 'Ny', 'K', 'G', 'Ng', 'R', 'L', 'Y',
      ],
    },
    entries,
    appendices,
    addendum_numbers,
  }

  writeFileSync(DICT_PATH, JSON.stringify(output))
  console.log('Normalized public/dictionary.json:', output.meta)
}

main()
