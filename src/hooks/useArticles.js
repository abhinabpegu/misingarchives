import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { articlesData } from '../data/articles'

const fromRow = (r) => ({
  slug: r.slug, title: r.title, category: r.category, type: r.type, excerpt: r.excerpt,
  author: r.author, date: r.date, coverImage: r.cover_image_url, featured: r.featured,
  coverCredit: r.cover_credit || null, coverCreditType: r.cover_credit_type || null,
  abstract: r.abstract, keywords: r.keywords || [], pdfUrl: r.pdf_url,
  sourceUrl: r.source_url, sourceLabel: r.source_label, content: r.content,
})

// Bundled articles show at once; database articles are merged in (same slug wins).
export function useArticles() {
  const [articles, setArticles] = useState(articlesData)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    let cancelled = false
    supabase.from('articles').select('*').eq('published', true).then(({ data }) => {
      if (cancelled) return
      if (data?.length) {
        const map = new Map(articlesData.map((a) => [a.slug, a]))
        data.forEach((r) => map.set(r.slug, fromRow(r)))
        setArticles([...map.values()])
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return { articles, loading }
}
