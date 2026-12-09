#!/usr/bin/env node
/**
 * Seeds public/dictionary.json into Supabase `dictionary_entries` table.
 *
 * Usage:
 *   VITE_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-dictionary.mjs
 *
 * Optionally reads .env.local if variables are not in the environment.
 * Replaces existing seeded rows cleanly (or pass --upsert to keep existing IDs).
 */

import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), '.env.local')
  if (!existsSync(envPath)) return
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvLocal()

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n' +
    'Run as:\n  VITE_SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx node scripts/seed-dictionary.mjs'
  )
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const dict = JSON.parse(readFileSync(resolve(process.cwd(), 'public/dictionary.json'), 'utf8'))

const rows = []
for (const entry of dict.entries || []) {
  rows.push({
    sort_order: entry.sort_order ?? entry.id,
    word: entry.word,
    section: entry.section || '',
    pos: entry.pos || '',
    pos_tags: entry.pos_tags || [],
    definition: entry.definition || '',
    senses: entry.senses || [],
    page: entry.page ?? null,
    category: 'dictionary',
    meta: {},
  })
}

for (const [cat, list] of Object.entries(dict.appendices || {})) {
  for (const entry of list || []) {
    rows.push({
      sort_order: entry.sort_order ?? entry.id,
      word: entry.word,
      section: entry.section || '',
      pos: entry.pos || '',
      pos_tags: entry.pos_tags || [],
      definition: entry.definition || '',
      senses: entry.senses || [],
      page: entry.page ?? null,
      category: cat,
      meta: {},
    })
  }
}

for (const entry of dict.addendum_numbers || []) {
  rows.push({
    sort_order: entry.sort_order ?? entry.id,
    word: entry.word,
    section: entry.section || '',
    pos: entry.pos || 'num.',
    pos_tags: entry.pos_tags || ['numeral'],
    definition: entry.definition || '',
    senses: entry.senses || [],
    page: entry.page ?? null,
    category: 'numbers',
    meta: { value: entry.value },
  })
}

async function seed() {
  console.log(`Prepared ${rows.length} dictionary rows. Clearing existing dictionary_entries...`)
  const { error: delErr } = await supabase
    .from('dictionary_entries')
    .delete()
    .neq('id', -1)

  if (delErr) {
    console.error('Failed to clear dictionary_entries:', delErr.message)
    process.exit(1)
  }

  const BATCH = 500
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH)
    const { error } = await supabase.from('dictionary_entries').insert(chunk)
    if (error) {
      console.error(`Insert failed at batch ${i}..${i + chunk.length}:`, error.message)
      process.exit(1)
    }
    console.log(`Inserted ${Math.min(i + BATCH, rows.length)} / ${rows.length}`)
  }

  console.log('Done seeding dictionary_entries!')
}

seed()
