import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  prepareLocalIndex,
  searchLocalDictionary,
  suggestLocalDictionary,
} from '../lib/dictionarySearch'

// Module-level cache so navigating away and back doesn't re-fetch /dictionary.json
let localIndexPromise = null
let cachedLocalIndex = null

async function getLocalIndex() {
  if (cachedLocalIndex) return cachedLocalIndex
  if (!localIndexPromise) {
    localIndexPromise = fetch('/dictionary.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        cachedLocalIndex = prepareLocalIndex(json)
        return cachedLocalIndex
      })
      .catch((err) => {
        localIndexPromise = null
        throw err
      })
  }
  return localIndexPromise
}

/**
 * Queries Supabase first (via search_dictionary / suggest_dictionary RPCs) and
 * gracefully falls back to the normalized /dictionary.json index if Supabase
 * is not configured or the dictionary table/RPCs are not deployed yet.
 */
export function useDictionary({
  query,
  mode,
  section,
  pos,
  category,
  page,
  pageSize = 40,
}) {
  const [results, setResults] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [categoryCounts, setCategoryCounts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [source, setSource] = useState(supabase ? 'supabase' : 'local')

  // Remember whether Supabase RPC is available in this session so we don't
  // keep hitting a 404 RPC on every keystroke if the migration hasn't run yet.
  const supabaseAvailableRef = useRef(Boolean(supabase))

  // Load category counts once
  useEffect(() => {
    let cancelled = false

    async function loadStats() {
      if (supabaseAvailableRef.current && supabase) {
        const { data, error: rpcErr } = await supabase.rpc('get_dictionary_stats')
        if (!cancelled && !rpcErr && Array.isArray(data) && data.length > 0) {
          const map = {}
          for (const row of data) map[row.category] = Number(row.entry_count)
          setCategoryCounts(map)
          return
        }
        if (!cancelled && rpcErr) {
          supabaseAvailableRef.current = false
        }
      }

      try {
        const index = await getLocalIndex()
        if (!cancelled) setCategoryCounts(index.counts)
      } catch {
        // Ignore stats error; main search handles errors
      }
    }

    loadStats()
    return () => { cancelled = true }
  }, [])

  // Main search effect (debounced slightly for smooth typing)
  useEffect(() => {
    let cancelled = false
    const delay = query.trim() ? 140 : 0

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      const offset = Math.max(0, (page - 1) * pageSize)

      if (supabaseAvailableRef.current && supabase) {
        const { data, error: rpcErr } = await supabase.rpc('search_dictionary', {
          p_query: query.trim(),
          p_mode: mode,
          p_section: section === 'all' ? null : section,
          p_pos: pos === 'all' ? null : pos,
          p_category: category,
          p_limit: pageSize,
          p_offset: offset,
        })

        if (cancelled) return

        if (!rpcErr && Array.isArray(data)) {
          // If Supabase table exists but is empty (0 rows on browse all), fall back to local JSON
          const isUnseededBrowse =
            !query.trim() &&
            section === 'all' &&
            pos === 'all' &&
            category === 'dictionary' &&
            data.length === 0
          if (!isUnseededBrowse) {
            setResults(data)
            setTotalCount(data.length > 0 ? Number(data[0].total_count) : 0)
            setSource('supabase')
            setLoading(false)
            return
          }
        }
        supabaseAvailableRef.current = false
      }

      try {
        const index = await getLocalIndex()
        if (cancelled) return
        const { rows, totalCount: total } = searchLocalDictionary(index, {
          query,
          mode,
          section,
          pos,
          category,
          limit: pageSize,
          offset,
        })
        setResults(rows)
        setTotalCount(total)
        setCategoryCounts((prev) => prev || index.counts)
        setSource('local')
      } catch {
        if (!cancelled) setError('Could not load the dictionary right now. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, delay)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, mode, section, pos, category, page, pageSize])

  const fetchSuggestions = useCallback(async (qText, searchMode = 'both', limit = 8) => {
    const trimmed = String(qText || '').trim()
    if (!trimmed) return []

    if (supabaseAvailableRef.current && supabase) {
      const { data, error: rpcErr } = await supabase.rpc('suggest_dictionary', {
        p_query: trimmed,
        p_mode: searchMode,
        p_limit: limit,
      })
      if (!rpcErr && Array.isArray(data) && data.length > 0) {
        return data
      }
    }

    const index = await getLocalIndex()
    return suggestLocalDictionary(index, { query: trimmed, mode: searchMode, limit })
  }, [])

  return {
    results,
    totalCount,
    categoryCounts,
    loading,
    error,
    source,
    fetchSuggestions,
  }
}
