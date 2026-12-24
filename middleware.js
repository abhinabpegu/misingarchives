import { articlesData } from './src/data/articles.js'
import { booksData } from './src/data/books.js'
import { clansData } from './src/data/learn/clans.js'
import {
  GENEALOGY_SOURCE,
  MYTHOLOGICAL_NODES,
  getClanGenealogy,
  getClanSlug,
} from './src/data/genealogy.js'

export const config = {
  matcher: [
    '/',
    '/about',
    '/digital-book-library',
    '/articles',
    '/article/:slug',
    '/book/:code',
    '/donations',
    '/contact',
    '/privacy-policy',
    '/terms-of-use',
    '/copyright-policy',
    '/learn/mising-motifs',
    '/learn/mising-terms',
    '/learn/dictionary',
    '/genealogy',
    '/genealogy/clans',
    '/genealogy/:clan',
    '/shop',
    '/shop/artisan/:slug',
    '/shop/product/:id',
  ],
}

const SITE_NAME = 'Mising Archives'
const SITE_URL = 'https://www.misingarchives.co.in'
const DEFAULT_DESCRIPTION =
  'Mising Archives is an independent, community-led initiative to preserve and share knowledge about the Mising Tribe — dictionary, genealogy & clans, Gamig handloom motifs, books, and writings.'

const BOT_UA_REGEX = new RegExp(
  [
    'googlebot', 'bingbot', 'duckduckbot', 'baiduspider', 'yandexbot',
    'facebookexternalhit', 'twitterbot', 'linkedinbot', 'slackbot', 'whatsapp',
    'telegrambot', 'discordbot', 'applebot',
    'gptbot', 'chatgpt-user', 'oai-searchbot', 'google-extended', 'ccbot',
    'claudebot', 'claude-web', 'anthropic-ai', 'perplexitybot', 'perplexity-user',
    'bytespider', 'diffbot', 'cohere-ai', 'youbot', 'amazonbot',
    'meta-externalagent', 'meta-externalfetcher', 'imagesiftbot', 'timpibot',
    'omgili', 'webzio-extended',
  ].join('|'),
  'i'
)

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function truncate(str = '', max = 160) {
  const s = String(str).trim()
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s
}

function normalizeDictQuery(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[:;.\-'"()]/g, '')
    .trim()
}

async function lookupDictionaryMatches(requestUrl, query, limit = 10) {
  const qNorm = normalizeDictQuery(query)
  if (!qNorm) return []
  try {
    const res = await fetch(new URL('/dictionary.json', requestUrl))
    if (!res.ok) return []
    const data = await res.json()
    const entries = Array.isArray(data?.entries) ? data.entries : []

    const exact = []
    const prefix = []
    const substring = []
    const defMatch = []

    for (const entry of entries) {
      const wNorm = normalizeDictQuery(entry.word)
      const dNorm = normalizeDictQuery(entry.definition)
      if (wNorm === qNorm) exact.push(entry)
      else if (wNorm.startsWith(qNorm)) prefix.push(entry)
      else if (wNorm.includes(qNorm)) substring.push(entry)
      else if (dNorm.includes(qNorm)) defMatch.push(entry)
    }

    return [...exact, ...prefix, ...substring, ...defMatch].slice(0, limit)
  } catch {
    return []
  }
}

function getMeta(url, dictMatches = []) {
  const { pathname, searchParams, origin } = url
  const abs = (path) => new URL(path, origin).toString()

  if (pathname.startsWith('/article/')) {
    const slug = decodeURIComponent(pathname.split('/article/')[1] || '')
    const article = articlesData.find((a) => a.slug === slug)
    if (article) {
      return {
        title: `${article.title} — ${SITE_NAME}`,
        description: article.excerpt || DEFAULT_DESCRIPTION,
        image: article.coverImage ? abs(article.coverImage) : null,
      }
    }
  }

  if (pathname.startsWith('/book/')) {
    const code = decodeURIComponent(pathname.split('/book/')[1] || '')
    const book = booksData.find((b) => b.code === code)
    if (book) {
      return {
        title: `${book.title} — ${SITE_NAME}`,
        description: `By ${book.author}. ${book.tags.join(', ')}.`,
        image: book.coverImage ? abs(book.coverImage) : null,
      }
    }
  }

  if (pathname === '/digital-book-library') {
    return {
      title: `Digital Book Library — ${SITE_NAME}`,
      description: 'Browse free digitised books on Mising language, history, culture, and folklore.',
      image: null,
    }
  }

  if (pathname === '/articles') {
    return {
      title: `Community Writings — ${SITE_NAME}`,
      description: 'Community writings, research, essays, and poetry on Mising language, culture, and history.',
      image: null,
    }
  }

  if (pathname === '/about') {
    return {
      title: `About — ${SITE_NAME}`,
      description: 'About Mising Archives — an independent, community-led digital archive preserving Mising history, language, culture, and craft.',
      image: null,
    }
  }

  if (pathname === '/donations') {
    return {
      title: `Donations — ${SITE_NAME}`,
      description: 'See how Mising Archives is funded and where donations go.',
      image: null,
    }
  }

  if (pathname === '/contact') {
    return {
      title: `Contact Us — ${SITE_NAME}`,
      description: 'Get in touch with Mising Archives.',
      image: null,
    }
  }

  if (pathname === '/privacy-policy') {
    return { title: `Privacy Policy — ${SITE_NAME}`, description: DEFAULT_DESCRIPTION, image: null }
  }

  if (pathname === '/terms-of-use') {
    return { title: `Terms of Use — ${SITE_NAME}`, description: DEFAULT_DESCRIPTION, image: null }
  }

  if (pathname === '/copyright-policy') {
    return {
      title: `Copyright Policy — ${SITE_NAME}`,
      description: 'How copyright works across Mising Archives — original site content, and books in the Digital Book Library.',
      image: null,
    }
  }

  if (pathname === '/learn/mising-motifs') {
    return {
      title: `Mising Motifs (Gamig) — Mising Attire & Handloom Weaving Patterns — ${SITE_NAME}`,
      description: 'Explore traditional Mising attire, Mising handloom, and weaving patterns (Gamig / Mimang) used in E:ge, Mibu Galuk, Rí:bí Gaseng, and traditional Mising textiles.',
      image: null,
    }
  }

  if (pathname === '/learn/mising-terms') {
    return {
      title: `Mising Terms — Everyday Mising Vocabulary — ${SITE_NAME}`,
      description: 'Common everyday words and phrases in Mising with their English meanings.',
      image: null,
    }
  }

  if (pathname === '/learn/dictionary') {
    const q = (searchParams.get('q') || '').trim()
    if (q && dictMatches.length > 0) {
      const top = dictMatches[0]
      return {
        title: `${q} (${top.word}) — Mising–English Dictionary — ${SITE_NAME}`,
        description: truncate(`Meaning of "${top.word}" in Mising–English Dictionary: ${top.definition}`),
        image: null,
      }
    }
    if (q) {
      return {
        title: `${q} — Mising–English Dictionary — ${SITE_NAME}`,
        description: `Search results for "${q}" in the Mising–English Dictionary (7,900+ entries).`,
        image: null,
      }
    }
    return {
      title: `Mising–English Dictionary (7,900+ Words & Meanings) — ${SITE_NAME}`,
      description: 'Search 7,900+ Mising and English dictionary words and meanings with smart Mising orthography and spelling-variant matching.',
      image: null,
    }
  }

  if (pathname === '/genealogy') {
    return {
      title: `Mising Genealogy & Ancestry — Ké:yum to Do:ni (Abotani) — ${SITE_NAME}`,
      description: 'Interactive Mising genealogy and ancestry tree from Ké:yum through Se:dí–Me:lo, Pédong Na:né, and Do:ni (Abotani), plus Mising clan lineages (Opín Amin).',
      image: null,
    }
  }

  if (pathname === '/genealogy/clans') {
    return {
      title: `Mising Clans (Opín Amin) — Genealogy, Spellings & Audio — ${SITE_NAME}`,
      description: `Directory of all ${clansData.length} Mising clans (Opín Amin) with standard Mising spellings, common spellings, IPA, pronunciation audio, and clan genealogy trees.`,
      image: null,
    }
  }

  if (pathname.startsWith('/genealogy/')) {
    const rawSlug = decodeURIComponent(pathname.slice('/genealogy/'.length))
    const { clan, documented, entry } = getClanGenealogy(rawSlug)
    if (clan) {
      return {
        title: `${clan.misingName} (${clan.legalSpelling.split(',')[0].trim()}) Clan Genealogy & Ancestry — ${SITE_NAME}`,
        description: documented && entry?.summary
          ? truncate(entry.summary)
          : `${clan.misingName} Opín (${clan.legalSpelling}) — Mising clan genealogy, ancestry from Do:ni (Abotani), IPA ${clan.ipa}, and pronunciation.`,
        image: null,
      }
    }
  }

  if (pathname === '/shop' || pathname.startsWith('/shop/')) {
    return {
      title: `Mising Handloom & Artisan Shop — Traditional Attire & Crafts — ${SITE_NAME}`,
      description: 'Discover handmade Mising attire, Mising handloom textiles, ornaments, and traditional crafts ordered directly from Mising artisans.',
      image: null,
    }
  }

  return {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    image: null,
  }
}

function getBotContent(url, dictMatches = []) {
  const { pathname, searchParams, origin } = url
  const abs = (path) => new URL(path, origin).toString()

  if (pathname.startsWith('/article/')) {
    const slug = decodeURIComponent(pathname.split('/article/')[1] || '')
    const article = articlesData.find((a) => a.slug === slug)
    if (article) {
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': article.type === 'research' ? 'ScholarlyArticle' : (article.category === 'Poetry' ? 'CreativeWork' : 'Article'),
        headline: article.title,
        description: article.excerpt,
        author: { '@type': 'Person', name: article.author },
        datePublished: article.date,
        image: article.coverImage ? abs(article.coverImage) : undefined,
        inLanguage: 'en',
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: { '@type': 'ImageObject', url: abs('/images/logo.png') },
        },
        mainEntityOfPage: url.toString(),
        license: 'https://creativecommons.org/licenses/by-sa/4.0/',
      }
      const html = `
        <article>
          <p><a href="/articles">← Back to Community Writings</a></p>
          <p><em>${escapeHtml(article.category)}</em></p>
          <h1>${escapeHtml(article.title)}</h1>
          <p>By ${escapeHtml(article.author)} · ${escapeHtml(article.date)}</p>
          ${article.content}
          ${article.sourceUrl ? `<p>${escapeHtml(article.sourceLabel || 'Source')}: <a href="${escapeHtml(article.sourceUrl)}">${escapeHtml(article.sourceUrl)}</a></p>` : ''}
          <p>Published by <a href="${SITE_URL}">Mising Archives</a>. Licensed CC BY-SA 4.0 unless noted otherwise.</p>
        </article>
      `
      return { html, jsonLd }
    }
  }

  if (pathname.startsWith('/book/')) {
    const code = decodeURIComponent(pathname.split('/book/')[1] || '')
    const book = booksData.find((b) => b.code === code)
    if (book) {
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Book',
        name: book.title,
        author: { '@type': 'Person', name: book.author },
        inLanguage: book.language,
        genre: book.tags,
        image: book.coverImage ? abs(book.coverImage) : undefined,
        url: url.toString(),
        isAccessibleForFree: true,
        provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      }
      const html = `
        <article>
          <p><a href="/digital-book-library">← Back to Digital Book Library</a></p>
          <p>Book ${escapeHtml(book.code)} · ${escapeHtml(book.language)}</p>
          <h1>${escapeHtml(book.title)}</h1>
          <p>By ${escapeHtml(book.author)}</p>
          <p>Tags: ${book.tags.map(escapeHtml).join(', ')}</p>
          <p>Archived by: ${escapeHtml(book.archivedBy)}</p>
          <p><a href="${escapeHtml(book.driveLink)}">Download this book</a></p>
        </article>
      `
      return { html, jsonLd }
    }
  }

  if (pathname === '/digital-book-library') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Digital Book Library',
      url: url.toString(),
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      about: 'Books on Mising language, history, culture, and folklore.',
    }
    const html = `
      <div>
        <h1>Digital Book Library</h1>
        <p>${booksData.length} freely downloadable books on Mising language, history, culture, and folklore.</p>
        <ul>
          ${booksData.map((b) => `<li><a href="/book/${escapeHtml(b.code)}">${escapeHtml(b.title)}</a> — ${escapeHtml(b.author)} (${escapeHtml(b.language)})</li>`).join('')}
        </ul>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/articles') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Community Writings',
      url: url.toString(),
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const sorted = [...articlesData].sort((a, b) => b.date.localeCompare(a.date))
    const html = `
      <div>
        <h1>Community Writings</h1>
        <ul>
          ${sorted.map((a) => `<li><a href="/article/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> — ${escapeHtml(a.author)}, ${escapeHtml(a.date)} (${escapeHtml(a.category)})</li>`).join('')}
        </ul>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/learn/dictionary') {
    const q = (searchParams.get('q') || '').trim()
    const jsonLd = q && dictMatches.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          name: `${q} — Mising–English Dictionary`,
          url: url.toString(),
          hasDefinedTerm: dictMatches.map((m) => ({
            '@type': 'DefinedTerm',
            name: m.word,
            description: m.definition,
          })),
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          name: 'Mising–English Dictionary',
          description: 'Searchable Mising and English dictionary with 7,900+ entries.',
          url: `${SITE_URL}/learn/dictionary`,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/learn/dictionary?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }
    const html = q && dictMatches.length > 0
      ? `
        <div>
          <h1>${escapeHtml(q)} — Mising–English Dictionary</h1>
          <dl>
            ${dictMatches.map((m) => `<dt><strong>${escapeHtml(m.word)}</strong></dt><dd>${escapeHtml(m.definition)}</dd>`).join('')}
          </dl>
          <p><a href="/learn/dictionary">Search the full Mising–English Dictionary</a></p>
        </div>
      `
      : `
        <div>
          <h1>Mising–English Dictionary</h1>
          <p>Search 7,900+ Mising and English dictionary entries with smart Mising orthography and spelling-variant matching.</p>
        </div>
      `
    return { html, jsonLd }
  }

  if (pathname === '/learn/mising-motifs') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Mising Motifs (Gamig) — Mising Attire & Handloom Weaving Patterns',
      description: 'Traditional Mising attire, handloom weaving patterns (Gamig / Mimang), and woven textiles.',
      url: `${SITE_URL}/learn/mising-motifs`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const html = `
      <div>
        <h1>Mising Motifs (Gamig) — Traditional Mising Attire &amp; Handloom</h1>
        <p>Explore traditional Mising weaving patterns (Gamig / Mimang), Mising handloom motifs, and traditional Mising attire such as Mibu Galuk, E:ge, Rí:bí Gaseng, and woven textiles.</p>
        <p><a href="/shop">Browse handmade Mising attire &amp; handloom in the Artisan Shop</a></p>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/learn/mising-terms') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: 'Mising Terms — Everyday Mising Vocabulary',
      url: `${SITE_URL}/learn/mising-terms`,
    }
    const html = `
      <div>
        <h1>Mising Terms</h1>
        <p>Common everyday words and phrases in Mising with their English meanings.</p>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/genealogy') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Mising Genealogy & Ancestry — Ké:yum to Do:ni (Abotani)',
      description: 'Interactive Mising genealogy and ancestry from Ké:yum through Se:dí–Me:lo and Pédong Na:né to Do:ni (Abotani), plus Mising clan lineages.',
      url: `${SITE_URL}/genealogy`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const html = `
      <div>
        <h1>Mising Genealogy &amp; Ancestry — Ké:yum to Do:ni (Abotani)</h1>
        <p>${escapeHtml(GENEALOGY_SOURCE.summary)}</p>
        <ul>
          ${MYTHOLOGICAL_NODES.map((n) => `<li><strong>${escapeHtml(n.label)}</strong>${n.bracketLabel ? ` ${escapeHtml(n.bracketLabel)}` : ''}: ${escapeHtml(n.summary)}</li>`).join('')}
        </ul>
        <p><a href="/genealogy/kumbang">Explore Kumbang Opín Genealogy</a> · <a href="/genealogy/clans">Browse all ${clansData.length} Mising Clans (Opín Amin)</a></p>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/genealogy/clans') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Mising Clans (Opín Amin) — Genealogy, Spellings & Pronunciation',
      url: `${SITE_URL}/genealogy/clans`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const html = `
      <div>
        <h1>Mising Opín Amin (Clans)</h1>
        <p>Browse all ${clansData.length} Mising clan names with standard spellings, common spellings, IPA, audio pronunciation, and individual clan genealogy pages.</p>
        <ul>
          ${clansData.map((c) => `<li><a href="/genealogy/${escapeHtml(getClanSlug(c))}">${escapeHtml(c.misingName)} (${escapeHtml(c.legalSpelling)})</a> — ${escapeHtml(c.ipa)}</li>`).join('')}
        </ul>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname.startsWith('/genealogy/')) {
    const rawSlug = decodeURIComponent(pathname.slice('/genealogy/'.length))
    const { clan, slug, documented, entry } = getClanGenealogy(rawSlug)
    if (clan) {
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${clan.misingName} Opín Genealogy`,
        url: `${SITE_URL}/genealogy/${slug}`,
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      }
      const html = `
        <div>
          <p><a href="/genealogy">← Mythological Genealogy</a> · <a href="/genealogy/clans">All ${clansData.length} Clans</a></p>
          <h1>${escapeHtml(clan.misingName)} Opín (${escapeHtml(clan.legalSpelling)})</h1>
          <p>IPA: ${escapeHtml(clan.ipa)}</p>
          <p>Lineage: Ké:yum → Se:dí–Me:lo → Pédong → Do:ni (Abotani) → ${escapeHtml(clan.misingName)}</p>
          ${documented && entry?.summary ? `<p>${escapeHtml(entry.summary)}</p>` : ''}
        </div>
      `
      return { html, jsonLd }
    }
  }

  if (pathname === '/shop' || pathname.startsWith('/shop/')) {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Mising Handloom & Artisan Shop',
      description: 'Handmade Mising attire, handloom textiles, ornaments, and crafts directly from Mising artisans.',
      url: `${SITE_URL}/shop`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const html = `
      <div>
        <h1>Mising Handloom &amp; Artisan Shop</h1>
        <p>Handmade Mising attire, Mising handloom textiles, ornaments, food, and crafts directly from Mising artisans.</p>
        <p><a href="/learn/mising-motifs">Explore Mising Motifs (Gamig)</a></p>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/about') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About Mising Archives',
      url: `${SITE_URL}/about`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    }
    const html = `
      <div>
        <h1>About Mising Archives</h1>
        <p>Mising Archives is an independent, community-led initiative to preserve and share knowledge about the Mising people — their history, language, culture, and craft.</p>
      </div>
    `
    return { html, jsonLd }
  }

  if (pathname === '/') {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/learn/dictionary?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    }
    const html = `
      <div>
        <h1>Mising Archives</h1>
        <p>${DEFAULT_DESCRIPTION}</p>
        <ul>
          <li><a href="/learn/dictionary">Mising–English Dictionary</a> — searchable Mising and English dictionary (7,900+ words)</li>
          <li><a href="/learn/mising-motifs">Mising Motifs (Gamig)</a> — traditional Mising attire, handloom &amp; weaving patterns</li>
          <li><a href="/genealogy">Mising Genealogy &amp; Ancestry</a> — Ké:yum to Do:ni (Abotani) &amp; <a href="/genealogy/clans">all ${clansData.length} Mising clans</a></li>
          <li><a href="/shop">Mising Handloom &amp; Artisan Shop</a> — handmade Mising attire and crafts</li>
          <li><a href="/digital-book-library">Digital Book Library</a> — ${booksData.length} free books</li>
          <li><a href="/articles">Community Writings</a> — original articles, essays, and poetry</li>
        </ul>
      </div>
    `
    return { html, jsonLd }
  }

  return null
}

export default async function middleware(request) {
  const url = new URL(request.url)

  const slug = url.pathname.startsWith('/article/') ? decodeURIComponent(url.pathname.slice(9)) : ''
  const base = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (slug && base && key) {
    try {
      const r = await fetch(`${base}/rest/v1/articles?published=eq.true&slug=eq.${encodeURIComponent(slug)}`, { headers: { apikey: key, authorization: `Bearer ${key}` } })
      const [row] = r.ok ? await r.json() : []
      if (row) {
        const i = articlesData.findIndex((a) => a.slug === slug)
        const article = { ...row, coverImage: row.cover_image_url, sourceUrl: row.source_url, sourceLabel: row.source_label }
        if (i < 0) articlesData.push(article)
        else articlesData[i] = article
      }
    } catch { /* fall back to bundled articles */ }
  }
  const userAgent = request.headers.get('user-agent') || ''
  const isBot = BOT_UA_REGEX.test(userAgent)

  const q = url.pathname === '/learn/dictionary' ? (url.searchParams.get('q') || '').trim() : ''
  const dictMatches = q ? await lookupDictionaryMatches(request.url, q, 10) : []

  const { title, description, image } = getMeta(url, dictMatches)
  const canonicalUrl = q
    ? `${url.origin}${url.pathname}?q=${encodeURIComponent(q)}`
    : `${url.origin}${url.pathname}`

  const res = await fetch(new URL('/index.html', request.url))
  let html = await res.text()

  html = html
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${escapeHtml(canonicalUrl)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${escapeHtml(canonicalUrl)}$2`)

  if (image) {
    html = html
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${image}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${image}$2`)
  }

  if (isBot) {
    const botContent = getBotContent(url, dictMatches)
    if (botContent) {
      const jsonLdScript = `<script type="application/ld+json">${JSON.stringify(botContent.jsonLd)}</script>`
      html = html
        .replace('</head>', `${jsonLdScript}\n</head>`)
        .replace('<div id="root"></div>', `<div id="root">${botContent.html}</div>`)
    }
  }

  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}
