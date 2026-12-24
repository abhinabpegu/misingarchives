// Run once from the project root: node apply-articles.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const out = {}
function edit(file, find, replace) {
  out[file] ??= readFileSync(file, 'utf8')
  const next = out[file].replace(find, replace)
  if (next === out[file]) throw new Error(`Nothing changed: ${file} has no match for ${find}. No files were written.`)
  out[file] = next
}
const after = (s, add) => [s, `${s}\n${add}`]

const app = 'src/App.jsx'
edit(app, ...after("const BooksAdmin = lazy(() => import('./pages/admin/BooksAdmin'))", "const ArticlesAdmin = lazy(() => import('./pages/admin/ArticlesAdmin'))"))
edit(app, ...after('<Route path="/manage/books" element={<RequireStaff><BooksAdmin /></RequireStaff>} />', '              <Route path="/manage/articles" element={<RequireStaff><ArticlesAdmin /></RequireStaff>} />'))

edit('src/pages/admin/AdminHome.jsx', '<Link to="/manage/books"', `<Link to="/manage/articles" style={{ ...cardBase, display: 'block', padding: '24px', textDecoration: 'none' }}>
  <h3 style={{ margin: '0 0 8px', fontSize: '16px', color: colors.text }}>Articles</h3>
  <p style={{ margin: 0, fontSize: '13px', color: colors.textSecondary }}>Write, edit and publish community writings.</p>
</Link>
<Link to="/manage/books"`)

const oldImport = "import { articlesData } from '../data/articles'"
const newImport = "import { useArticles } from '../hooks/useArticles'"

const list = 'src/pages/Articles.jsx'
edit(list, oldImport, newImport)
edit(list, "const [filterCategory, setFilterCategory] = useState('All')", "const [filterCategory, setFilterCategory] = useState('All')\n  const { articles: articlesData } = useArticles()")
edit(list, /\}, \[\]\)(\s+const displayedArticles)/, '}, [articlesData])$1')

const detail = 'src/pages/ArticleDetail.jsx'
edit(detail, oldImport, newImport)
edit(detail, 'const article = articlesData.find(a => a.slug === slug)', 'const { articles, loading } = useArticles()\n  const article = articles.find(a => a.slug === slug)')
edit(detail, /(\r?\n\s*if \(!article\) \{\s*return \()/, "\n  if (!article && loading) return <div style={{ minHeight: '60vh' }} />\n$1")

const home = 'src/pages/Home.jsx'
edit(home, oldImport, newImport)
edit(home, 'const { mimang } = useMimang()', 'const { mimang } = useMimang()\n  const { articles: articlesData } = useArticles()')
edit(home, /(localeCompare\(a\.date\)\),\s*)\[\]/, '$1[articlesData]')

// Link previews and crawlers: fetch database articles in the middleware
edit('middleware.js', 'const url = new URL(request.url)', `const url = new URL(request.url)

  const slug = url.pathname.startsWith('/article/') ? decodeURIComponent(url.pathname.slice(9)) : ''
  const base = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (slug && base && key) {
    try {
      const r = await fetch(\`\${base}/rest/v1/articles?published=eq.true&slug=eq.\${encodeURIComponent(slug)}\`, { headers: { apikey: key, authorization: \`Bearer \${key}\` } })
      const [row] = r.ok ? await r.json() : []
      if (row) {
        const i = articlesData.findIndex((a) => a.slug === slug)
        const article = { ...row, coverImage: row.cover_image_url, sourceUrl: row.source_url, sourceLabel: row.source_label }
        if (i < 0) articlesData.push(article)
        else articlesData[i] = article
      }
    } catch { /* fall back to bundled articles */ }
  }`)

for (const [file, text] of Object.entries(out)) writeFileSync(file, text)
console.log('Updated:', Object.keys(out).join(', '))
