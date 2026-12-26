import { writeFileSync } from 'fs'
import { articlesData } from '../src/data/articles.js'
import { booksData } from '../src/data/books.js'
import { clansData } from '../src/data/learn/clans.js'
import { getClanSlug } from '../src/data/genealogy.js'

const SITE_URL = 'https://www.misingarchives.co.in'

const staticRoutes = [
  '/',
  '/about',
  '/digital-book-library',
  '/articles',
  '/shop',
  '/donations',
  '/notices',
  '/contact',
  '/privacy-policy',
  '/terms-of-use',
  '/copyright-policy',
  '/learn/mising-motifs',
  '/learn/mising-terms',
  '/learn/dictionary',
  '/genealogy',
  '/genealogy/clans',
]
const urls = [
  ...staticRoutes.map((path) => ({ loc: `${SITE_URL}${path}` })),
  ...clansData.map((clan) => ({
    loc: `${SITE_URL}/genealogy/${getClanSlug(clan)}`,
  })),
  ...articlesData.map((article) => ({
    loc: `${SITE_URL}/article/${article.slug}`,
    lastmod: article.date,
  })),
  ...booksData.map((book) => ({
    loc: `${SITE_URL}/book/${book.code}`,
  })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>
`

writeFileSync('public/sitemap.xml', xml)
console.log(`sitemap.xml generated with ${urls.length} URLs`)