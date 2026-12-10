// Mising orthography normalization, trigram/edit-distance scoring, and
// client-side fallback search (mirrored 1:1 with supabase/migrations/002_dictionary.sql).

export const MISING_SECTIONS = [
  'I', 'Í', 'U', 'E', 'É', 'O', 'A',
  'P', 'B', 'M', 'T', 'D', 'N', 'S',
  'J', 'Ny', 'K', 'G', 'Ng', 'R', 'L', 'Y',
]

export const MISING_DIALECTS = [
  'Pagro',
  'Mo:ying',
  'Délu',
  'Sa:yang',
  'Oyan',
  'Dambug',
]

export const REPORT_TYPES = [
  { id: 'inaccurate_definition', label: 'Inaccurate / wrong definition' },
  { id: 'spelling_error', label: 'Spelling error in Mising word' },
  { id: 'pos_error', label: 'Wrong part of speech' },
  { id: 'missing_word', label: 'Suggest a missing word' },
  { id: 'dialect_or_variant', label: 'Dialect word / alternative spelling' },
  { id: 'other', label: 'Other error' },
]

export const DICTIONARY_CATEGORIES = [
  { id: 'dictionary', label: 'Main Dictionary' },
  { id: 'sociological_terms', label: 'Sociological Terms' },
  { id: 'parts_of_human_body', label: 'Body Parts' },
  { id: 'human_diseases', label: 'Human Diseases' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'all', label: 'All Entries' },
]

export const POS_FILTERS = [
  { id: 'all', label: 'All Parts of Speech' },
  { id: 'noun', label: 'Noun (n.)' },
  { id: 'verb', label: 'Verb (v.)' },
  { id: 'adjective', label: 'Adjective (adj.)' },
  { id: 'adverb', label: 'Adverb (adv.)' },
  { id: 'pronoun', label: 'Pronoun (pro.)' },
  { id: 'affix', label: 'Affix / Particle' },
  { id: 'conjunction', label: 'Conjunction' },
  { id: 'preposition', label: 'Preposition' },
  { id: 'interjection', label: 'Interjection' },
  { id: 'numeral', label: 'Numeral' },
]

export function misingFold(input = '') {
  return String(input)
    .replace(/İ/g, 'I')
    .toLowerCase()
    .replace(/[é]/g, 'e')
    .replace(/[íì]/g, 'i')
    .replace(/c/g, 'e')
    .replace(/v/g, 'i')
    .replace(/–/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

export function misingPlain(input = '') {
  return misingFold(input)
    .replace(/:/g, '')
    .replace(/[-/.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function misingCompact(input = '') {
  return misingPlain(input).replace(/[^a-z0-9]+/g, '')
}

export function getSection(word = '') {
  const w = String(word).trim()
  if (!w) return ''
  const lower = w.toLowerCase()
  if (lower.startsWith('ng')) return 'Ng'
  if (lower.startsWith('ny')) return 'Ny'
  const first = w[0]
  if (first === 'Í' || first === 'í' || first === 'İ') return 'Í'
  if (first === 'É' || first === 'é') return 'É'
  return first.toUpperCase()
}

export function normalizePosTags(posString = '') {
  const tags = new Set()
  const s = String(posString).toLowerCase()
  if (!s) return []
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
  return [...tags]
}

/**
 * Generates common keyboard spellings for a Mising headword (for display in the detail modal).
 * e.g. "Lí:né" -> ["Lí:né", "Líné", "Li:ne", "Line", "Lv:nc", "Lvnc"]
 */
export function getMisingVariants(word = '') {
  const w = String(word).trim()
  if (!w) return []
  const variants = new Set()
  variants.add(w)

  const noColon = w.replace(/:/g, '')
  variants.add(noColon)

  const asciiPlain = w
    .replace(/[Éé]/g, (m) => (m === 'É' ? 'E' : 'e'))
    .replace(/[Ííìİ]/g, (m) => (m === 'Í' || m === 'İ' ? 'I' : 'i'))
  variants.add(asciiPlain)
  variants.add(asciiPlain.replace(/:/g, ''))

  const cvWithColon = w
    .replace(/[Éé]/g, (m) => (m === 'É' ? 'C' : 'c'))
    .replace(/[Ííìİ]/g, (m) => (m === 'Í' || m === 'İ' ? 'V' : 'v'))
  variants.add(cvWithColon)
  variants.add(cvWithColon.replace(/:/g, ''))

  return [...variants]
}

function makeTrigrams(str) {
  if (!str) return new Set()
  const padded = `  ${str} `
  const set = new Set()
  for (let i = 0; i <= padded.length - 3; i++) {
    set.add(padded.slice(i, i + 3))
  }
  return set
}

export function trigramSimilarity(a, bSetOrStr, bSetMaybe) {
  const setA = typeof a === 'string' ? makeTrigrams(a) : a
  const setB = bSetMaybe || (typeof bSetOrStr === 'string' ? makeTrigrams(bSetOrStr) : bSetOrStr)
  if (!setA.size || !setB.size) return 0
  let inter = 0
  for (const g of setA) {
    if (setB.has(g)) inter++
  }
  const union = setA.size + setB.size - inter
  return union === 0 ? 0 : inter / union
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function prepareLocalIndex(dictJson) {
  const all = []
  const pushItem = (item, category) => {
    const word = item.word || ''
    const def = item.definition || ''
    const plain = misingPlain(word)
    const defLower = def.toLowerCase()
    const altSpellings = Array.isArray(item.alternative_spellings) ? item.alternative_spellings : []
    const dialectVariants = Array.isArray(item.dialect_variants) ? item.dialect_variants : []
    const variantPlains = [
      ...altSpellings.map((s) => misingPlain(s)),
      ...dialectVariants.map((d) => misingPlain(d?.word || '')),
    ].filter(Boolean)
    const variantsJoined = variantPlains.join(' | ')

    all.push({
      id: item.id,
      sort_order: item.sort_order ?? item.id,
      word,
      section: item.section || '',
      pos: item.pos || '',
      pos_tags: item.pos_tags || [],
      definition: def,
      senses: item.senses || [],
      page: item.page ?? null,
      category: item.category || category,
      meta: item.value != null ? { value: item.value } : {},
      alternative_spellings: altSpellings,
      dialect_variants: dialectVariants,
      _wordLower: word.toLowerCase(),
      _wordFold: misingFold(word),
      _wordPlain: plain,
      _wordCompact: misingCompact(word),
      _wordTrigrams: makeTrigrams(plain),
      _variantPlains: variantPlains,
      _variantsJoined: variantsJoined,
      _variantsTrigrams: makeTrigrams(variantsJoined),
      _defLower: defLower,
      _defTrimmed: defLower.replace(/[.\s]+$/, ''),
      _defTrigrams: makeTrigrams(defLower.slice(0, 120)),
    })
  }

  for (const e of dictJson.entries || []) pushItem(e, 'dictionary')
  for (const [cat, list] of Object.entries(dictJson.appendices || {})) {
    for (const e of list || []) pushItem(e, cat)
  }
  for (const e of dictJson.addendum_numbers || []) pushItem(e, 'numbers')

  const counts = {}
  for (const row of all) {
    counts[row.category] = (counts[row.category] || 0) + 1
  }

  return { rows: all, counts }
}

function matchesFilters(row, { category, section, pos }) {
  if (category && category !== 'all' && row.category !== category) return false
  if (section && section !== 'all' && row.section !== section) return false
  if (pos && pos !== 'all' && !row.pos_tags.includes(pos)) return false
  return true
}

export function searchLocalDictionary(
  index,
  {
    query = '',
    mode = 'both',
    section = 'all',
    pos = 'all',
    category = 'dictionary',
    limit = 40,
    offset = 0,
  } = {}
) {
  if (!index || !index.rows) return { rows: [], totalCount: 0 }

  const qRaw = String(query || '').trim()
  const filters = { category, section, pos }

  if (!qRaw) {
    const filtered = index.rows.filter((r) => matchesFilters(r, filters))
    const slice = filtered.slice(offset, offset + limit).map((r) => ({
      ...stripInternal(r),
      match_type: 'browse',
      score: 0,
    }))
    return { rows: slice, totalCount: filtered.length }
  }

  const qLower = qRaw.toLowerCase()
  const qFold = misingFold(qRaw)
  const qPlain = misingPlain(qRaw)
  const qCompact = misingCompact(qRaw)
  const qTrigrams = makeTrigrams(qPlain)
  const qEngTrigrams = makeTrigrams(qLower)
  const wordRegex = qLower.length >= 2 ? new RegExp(`\\b${escapeRegExp(qLower)}\\b`, 'i') : null
  const tokens = qLower.split(/\s+/).filter((t) => t.length >= 2)

  const checkMising = mode === 'both' || mode === 'mising'
  const checkEnglish = mode === 'both' || mode === 'english'

  const scored = []

  for (const r of index.rows) {
    if (!matchesFilters(r, filters)) continue

    let mScore = 0
    let mType = null

    if (checkMising) {
      if (r._wordLower === qLower) {
        mScore = 1000
        mType = 'exact'
      } else if (r._wordFold === qFold) {
        mScore = 950
        mType = 'variant'
      } else if (r._wordPlain === qPlain) {
        mScore = 900
        mType = 'variant'
      } else if (qPlain.length >= 1 && r._variantPlains.includes(qPlain)) {
        mScore = 880
        mType = 'dialect_or_alt'
      } else if (qCompact.length >= 2 && r._wordCompact === qCompact) {
        mScore = 850
        mType = 'variant'
      } else if (qPlain.length >= 1 && r._wordPlain.startsWith(qPlain)) {
        mScore = 740 - Math.min(r._wordPlain.length, 100)
        mType = 'prefix'
      } else if (qCompact.length >= 2 && r._wordCompact.startsWith(qCompact)) {
        mScore = 690 - Math.min(r._wordCompact.length, 100)
        mType = 'prefix'
      } else if (qPlain.length >= 2 && r._variantsJoined.includes(qPlain)) {
        mScore = 540
        mType = 'dialect_or_alt'
      } else if (qPlain.length >= 2 && r._wordPlain.includes(qPlain)) {
        mScore = 510 - Math.min(r._wordPlain.length, 80)
        mType = 'substring'
      } else if (qPlain.length >= 3) {
        const sim = trigramSimilarity(qTrigrams, r._wordTrigrams)
        if (sim >= 0.24) {
          mScore = 330 * sim
          mType = 'fuzzy'
        } else if (r._variantsJoined) {
          const vSim = trigramSimilarity(qTrigrams, r._variantsTrigrams)
          if (vSim >= 0.24) {
            mScore = 300 * vSim
            mType = 'fuzzy'
          }
        }
      }
    }

    let eScore = 0
    let eType = null

    if (checkEnglish && r._defLower) {
      if (r._defTrimmed === qLower) {
        eScore = 830
        eType = 'english_exact'
      } else if (wordRegex && wordRegex.test(r._defLower)) {
        eScore = 650
        eType = 'english_word'
      } else if (tokens.length > 1 && tokens.every((t) => r._defLower.includes(t))) {
        eScore = 490
        eType = 'english_fts'
      } else if (qLower.length >= 2 && r._defLower.includes(qLower)) {
        eScore = 360
        eType = 'english_substring'
      } else if (qLower.length >= 4) {
        const sim = trigramSimilarity(qEngTrigrams, r._defTrigrams)
        if (sim >= 0.24) {
          eScore = 220 * sim
          eType = 'english_fuzzy'
        }
      }
    }

    const bestScore = Math.max(mScore, eScore)
    if (bestScore > 0) {
      scored.push({
        row: r,
        score: bestScore,
        match_type: mScore >= eScore ? mType : eType,
      })
    }
  }

  scored.sort((a, b) => b.score - a.score || a.row.sort_order - b.row.sort_order)

  const slice = scored.slice(offset, offset + limit).map((item) => ({
    ...stripInternal(item.row),
    match_type: item.match_type,
    score: item.score,
  }))

  return { rows: slice, totalCount: scored.length }
}

export function suggestLocalDictionary(index, { query = '', mode = 'both', limit = 10 } = {}) {
  const q = String(query || '').trim()
  if (!q) return []
  return searchLocalDictionary(index, {
    query: q,
    mode,
    category: 'all',
    section: 'all',
    pos: 'all',
    limit,
    offset: 0,
  }).rows
}

function stripInternal(r) {
  return {
    id: r.id,
    sort_order: r.sort_order,
    word: r.word,
    section: r.section,
    pos: r.pos,
    pos_tags: r.pos_tags,
    definition: r.definition,
    senses: r.senses,
    page: r.page,
    category: r.category,
    meta: r.meta,
    alternative_spellings: r.alternative_spellings || [],
    dialect_variants: r.dialect_variants || [],
  }
}

export function getMatchBadgeLabel(matchType) {
  switch (matchType) {
    case 'exact':
      return 'Exact Mising'
    case 'variant':
      return 'Spelling match'
    case 'dialect_or_alt':
      return 'Dialect / Alt'
    case 'prefix':
      return 'Starts with'
    case 'substring':
      return 'Contains'
    case 'fuzzy':
      return 'Nearest Mising'
    case 'english_exact':
      return 'Exact English'
    case 'english_word':
      return 'English match'
    case 'english_fts':
      return 'English keywords'
    case 'english_substring':
      return 'In definition'
    case 'english_fuzzy':
      return 'Near English'
    default:
      return ''
  }
}
