import { clansData } from './learn/clans.js'

export const GENEALOGY_SOURCE = {
  approvedBy: 'Kumbang Ope: Kébang',
  project: 'Odong Kinsulai',
  organization: 'Takam Mising Sí:sang Kébang',
  url: 'https://sisangkebang.in',
  summary:
    'Compiled from anthropological accounts and Mising oral traditions, documented under the Odong Kinsulai project of Takam Mising Sí:sang Kébang.',
}

export const GENEALOGY_CITATIONS = [
  {
    id: 'odong-kisulai',
    label: 'Takam Mising Sí:sang Kébang — Odong Kinsulai',
    url: 'https://sisangkebang.in',
  },
  {
    id: 'mak-yelam',
    label: 'Mising Agom Kébang — Yelam (Faith): Kéyum to Pédong Na:né cosmological sequence',
    url: 'https://misingagomkebang.in/mising_culture_yelam.php',
  },
]

export const PHASE_META = {
  primordial: {
    label: 'Cosmic Evolution',
    description: 'Stages of universal evolution from the primordial void (Kéyum) to Mukseng, as preserved in Mibu A:bang oral traditions.',
  },
  creator: {
    label: 'Creator Union',
    description: 'The union of Earth (Se:dí) and Sky (Me:lo), revered as the ultimate creator of the world.',
  },
  celestial: {
    label: 'Dígír & Do:nyi–Po:lo',
    description: 'The lineage descending from Se:dí–Me:lo through Dígír, Írkong, and Ko:jin to Do:nyi (Sun) and Po:lo (Moon).',
  },
  human: {
    label: 'Lineage to Abotani',
    description: 'Generations descending from Se:dí–Me:lo through Pédong Na:né to Do:ni (Abotani), mythical ancestor of the Tani tribes.',
  },
}

export const MYTHOLOGICAL_NODES = [
  {
    id: 'keyum',
    label: 'Kéyum',
    altNames: ['Keyum'],
    phase: 'primordial',
    role: 'Primordial Void',
    gender: null,
    parents: [],
    children: ['yumkang'],
    summary: 'The primordial void and absolute beginning of creation before anything existed.',
    description:
      'In Mising and wider Tani oral traditions, Kéyum refers to the primordial void — the original state of nothingness at the absolute beginning of the universe.',
  },
  {
    id: 'yumkang',
    label: 'Yumkang',
    altNames: ['Yumka'],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['keyum'],
    children: ['kasi'],
    summary: 'First stage following Kéyum in the evolution of the universe.',
    description:
      'In Mising oral accounts (Mibu A:bang), Yumkang follows Kéyum as the first named stage in the evolution of the universe. Specific interpretations of these early stages vary across shamanic recitations.',
  },
  {
    id: 'kasi',
    label: 'Ka:si',
    altNames: ['Kasi', 'Kasing'],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['yumkang'],
    children: ['siang'],
    summary: 'Second stage after Kéyum in the cosmic evolutionary sequence.',
    description:
      'Ka:si follows Yumkang in the seven-stage sequence of cosmic evolution recorded in Mising and related Tani oral traditions.',
  },
  {
    id: 'siang',
    label: 'Siang / Sian',
    altNames: ['Siang', 'Sian'],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['kasi'],
    children: ['abo'],
    summary: 'Third stage after Kéyum in the cosmic evolutionary sequence.',
    description:
      'Preserved in oral recitations as Siang or Sian, this stage follows Ka:si in the cosmological progression toward Se:dí–Me:lo.',
  },
  {
    id: 'abo',
    label: 'A:bo / Anbo',
    altNames: ['A:bo', 'Anbo', 'Abo'],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['siang'],
    children: ['bomuk'],
    summary: 'Fourth stage after Kéyum in the cosmic evolutionary sequence.',
    description:
      'Recorded across Mising and Tani oral recitations as A:bo or Anbo, continuing the sequence from Siang / Sian toward Bomuk.',
  },
  {
    id: 'bomuk',
    label: 'Bomuk',
    altNames: ['Bomug'],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['abo'],
    children: ['mukseng'],
    summary: 'Fifth stage after Kéyum in the cosmic evolutionary sequence.',
    description:
      'Bomuk (also written Bomug in some accounts) follows A:bo / Anbo and immediately precedes Mukseng in the cosmic evolutionary sequence.',
  },
  {
    id: 'mukseng',
    label: 'Mukseng',
    altNames: [],
    phase: 'primordial',
    role: 'Cosmic Evolution Stage',
    gender: null,
    parents: ['bomuk'],
    children: ['sedi-melo'],
    summary: 'Final stage of the early cosmic sequence immediately preceding Se:dí and Me:lo.',
    description:
      'Mukseng completes the seven-stage sequence beginning at Kéyum. After Mukseng emerge Se:dí and Me:lo.',
  },
  {
    id: 'sedi-melo',
    label: 'Se:dí — Me:lo',
    altNames: ['Sé:di-Mé:lo', 'Sedi-Melo'],
    phase: 'creator',
    role: 'Ultimate Creator Union',
    gender: 'Feminine (Se:dí) & Masculine (Me:lo)',
    parents: ['mukseng'],
    children: ['digir', 'diling'],
    highlight: 'creator',
    summary: 'The union of Earth (Se:dí, feminine) and Sky (Me:lo, masculine), revered as the ultimate creator of the world.',
    description:
      'Se:dí–Me:lo refers to the union of Earth (Se:dí, feminine) and Sky (Me:lo, masculine). In Tani anthropological accounts and folklore, Se:dí–Me:lo is revered as the ultimate creator of the world; however, worship is not directed to Se:dí–Me:lo directly, but instead toward Do:nyi–Po:lo (Sun and Moon).',
  },
  {
    id: 'digir',
    label: 'Dígír',
    altNames: ['Digir'],
    phase: 'celestial',
    role: 'Lineage from Se:dí–Me:lo',
    gender: null,
    parents: ['sedi-melo'],
    children: ['isikong'],
    summary: 'First figure in the celestial branch descending from Se:dí–Me:lo.',
    description:
      'Dígír descends from Se:dí–Me:lo along the branch that leads through Írkong and Ko:jin to Do:nyi and Po:lo.',
  },
  {
    id: 'isikong',
    label: 'Írkong',
    altNames: ['Irkong', 'Ísíkong', 'Isikong'],
    phase: 'celestial',
    role: 'Branching Ancestral Link',
    gender: null,
    parents: ['digir'],
    children: ['kongki', 'koimang', 'kojin'],
    summary: 'Descends from Dígír and branches into Kongki, Ko:mang, and Ko:jin.',
    description:
      'Following Dígír in this genealogical account, Írkong branches into Kongki, Ko:mang, and Ko:jin.',
  },
  {
    id: 'kongki',
    label: 'Kongki',
    altNames: [],
    phase: 'celestial',
    role: 'Descendant of Írkong',
    gender: null,
    parents: ['isikong'],
    children: [],
    summary: 'Lineage descending from Írkong alongside Ko:mang and Ko:jin.',
    description:
      'Kongki appears as one of the branches descending from Írkong in the Dígír lineage.',
  },
  {
    id: 'koimang',
    label: 'Ko:mang',
    altNames: ['Komang', 'Koimang'],
    phase: 'celestial',
    role: 'Descendant of Írkong',
    gender: null,
    parents: ['isikong'],
    children: [],
    summary: 'Lineage descending from Írkong alongside Kongki and Ko:jin.',
    description:
      'Ko:mang appears alongside Kongki as a branch descending from Írkong in the Dígír lineage.',
  },
  {
    id: 'kojin',
    label: 'Ko:jin',
    altNames: ['Kojin'],
    phase: 'celestial',
    role: 'Precursor to Do:nyi–Po:lo',
    gender: null,
    parents: ['isikong'],
    children: ['donyi'],
    summary: 'Descends from Írkong and precedes Jité/Jiné (Do:nyi).',
    description:
      'In this mythological genealogy, Ko:jin descends from Írkong and stands directly above Jité/Jiné (Do:nyi).',
  },
  {
    id: 'donyi',
    label: 'Jité / Jiné',
    bracketLabel: '(Do:nyi)',
    altNames: ['Donyi', 'Do:nyi', 'Jité', 'Jiné'],
    phase: 'celestial',
    role: 'Sun · Female',
    gender: 'Female',
    parents: ['kojin'],
    children: [],
    highlight: 'donyi-polo',
    summary: 'Do:nyi (Sun, female) — paired with Po:lo as the visible focus of reverence for Se:dí–Me:lo.',
    description:
      'Jité / Jiné (Do:nyi) represents the Sun (female). While Se:dí–Me:lo is revered as the ultimate creator of the world, Tani reverence is directed toward Do:nyi–Po:lo, pairing Do:nyi (Sun, female) with Po:lo (Moon, male).',
  },
  {
    id: 'polo',
    label: 'Lo:né / Mo:né',
    bracketLabel: '(Po:lo)',
    altNames: ['Polo', 'Po:lo', 'Lo:né', 'Mo:né'],
    phase: 'celestial',
    role: 'Moon · Male',
    gender: 'Male',
    parents: [],
    children: [],
    highlight: 'donyi-polo',
    summary: 'Po:lo (Moon, male) — paired with Do:nyi in the dual Do:nyi–Po:lo reverence.',
    description:
      'Lo:né / Mo:né (Po:lo) represents the Moon (male). Together with Jité / Jiné (Do:nyi, Sun, female), Po:lo forms Do:nyi–Po:lo, through which Se:dí–Me:lo is revered.',
  },
  {
    id: 'diling',
    label: 'Dílíng',
    altNames: ['Diling', 'Di:lung'],
    phase: 'human',
    role: '1st Generation from Se:dí–Me:lo',
    gender: null,
    parents: ['sedi-melo'],
    children: ['litung'],
    summary: 'First generation descending from Se:dí–Me:lo toward Pédong Na:né.',
    description:
      'Dílíng (also recorded as Di:lung) is the first generation descending from Se:dí–Me:lo along the line leading to Pédong Na:né.',
  },
  {
    id: 'litung',
    label: 'Lí:tung',
    altNames: ['Litung'],
    phase: 'human',
    role: '2nd Generation from Se:dí–Me:lo',
    gender: null,
    parents: ['diling'],
    children: ['tuye'],
    summary: 'Second generation from Se:dí–Me:lo, begotten by Dílíng.',
    description:
      'Lí:tung continues the generational sequence from Dílíng toward Tu:yé and Yépé.',
  },
  {
    id: 'tuye',
    label: 'Tu:yé',
    altNames: ['Tuye', 'Tuyé'],
    phase: 'human',
    role: '3rd Generation from Se:dí–Me:lo',
    gender: null,
    parents: ['litung'],
    children: ['yepe'],
    summary: 'Third generation from Se:dí–Me:lo, begotten by Lí:tung.',
    description:
      'Tu:yé follows Lí:tung in the oral-traditional lineage descending from Se:dí–Me:lo.',
  },
  {
    id: 'yepe',
    label: 'Yépé',
    altNames: ['Yepe'],
    phase: 'human',
    role: '4th Generation · Parent of Pédong',
    gender: null,
    parents: ['tuye'],
    children: ['pedong'],
    summary: 'Fourth generation from Se:dí–Me:lo and progenitor of Pédong Na:né.',
    description:
      'Yépé follows Tu:yé and gives birth to Pédong Na:né in Mising oral traditions.',
  },
  {
    id: 'yidum',
    label: 'Yi:dum Boté',
    bracketLabel: '(God of Winds)',
    altNames: ['Yidum Bote', 'Yi:dum Boté'],
    phase: 'human',
    role: 'God of the Winds · Male',
    gender: 'Male',
    parents: [],
    children: [],
    highlight: 'pedong',
    summary: 'The god of the winds, wedded to Pédong Na:né (Mother Rain / Rain Goddess).',
    description:
      'According to Mising Agom Kébang (Yelam), Yi:dum Boté (the god of the winds, male) wedded Pédong Na:né (Mother Rain / Rain Goddess), from whose union everything on earth — including human and supernatural beings — was created.',
  },
  {
    id: 'pedong',
    label: 'Pédong',
    bracketLabel: '(Pédong Na:né)',
    altNames: ['Pédong Na:né', 'Pedong Nane'],
    phase: 'human',
    role: 'Rain Goddess · Female',
    gender: 'Female',
    parents: ['yepe'],
    children: ['doni', 'dobi', 'supernatural', 'several-descendant'],
    highlight: 'pedong',
    summary: 'Great-great-granddaughter of Se:dí–Me:lo; Pédong Na:né (Mother Rain / Rain Goddess) wedded Yi:dum Boté.',
    description:
      'Pédong Na:né (literally "Mother Rain" / Rain Goddess, female) is the great-great-granddaughter of Se:dí–Me:lo. According to Mising Agom Kébang (Yelam), after being wedded to Yi:dum Boté (the god of the winds), Pédong Na:né created everything on earth, including human and supernatural beings — from whom Do:ni (Abotani) and the Do:bí lineage descend.',
  },
  {
    id: 'doni',
    label: 'Do:ni',
    bracketLabel: '(Abotani)',
    altNames: ['Abotani', 'Abo Tani', 'Tani'],
    phase: 'human',
    role: 'First Human Ancestor',
    gender: null,
    parents: ['pedong'],
    children: [],
    highlight: 'abotani',
    summary: 'The mythical first human ancestor, from whom all clans of the Tani tribes descend.',
    description:
      'Do:ni (Abotani) is the mythical first human ancestor in Mising and wider Tani oral traditions. Mythology holds that all clans of the Tani tribes — including the Mising — are descendants of Abotani.',
  },
  {
    id: 'dobi',
    label: 'Do:bí',
    altNames: ['Dobi', 'Dobir'],
    phase: 'human',
    role: 'Branch from Pédong',
    gender: null,
    parents: ['pedong'],
    children: ['bini', 'biag'],
    summary: 'Lineage branching from Pédong alongside Do:ni (Abotani), leading to Bírí and Bíag.',
    description:
      'In this genealogical record, Do:bí branches from Pédong alongside Do:ni (Abotani), continuing into Bírí and Bíag.',
  },
  {
    id: 'bini',
    label: 'Bírí',
    altNames: ['Biri'],
    phase: 'human',
    role: 'Descendant of Do:bí',
    gender: null,
    parents: ['dobi'],
    children: [],
    summary: 'Lineage descending from Do:bí in this oral-traditional genealogy.',
    description:
      'Bírí appears under Do:bí as one of the two recorded branches descending from Do:bí.',
  },
  {
    id: 'biag',
    label: 'Bíag',
    altNames: ['Biag'],
    phase: 'human',
    role: 'Descendant of Do:bí',
    gender: null,
    parents: ['dobi'],
    children: [],
    summary: 'Lineage descending from Do:bí alongside Bírí.',
    description:
      'Bíag appears alongside Bírí as a recorded branch descending from Do:bí.',
  },
  {
    id: 'supernatural',
    label: 'Other Descendants',
    bracketLabel: '(Supernatural Entities)',
    altNames: ['Supernatural Beings'],
    phase: 'human',
    role: 'Supernatural & Other Lineages',
    gender: null,
    parents: ['pedong'],
    children: [],
    summary: 'Several other descendants (supernatural entities) born of Pédong Na:né and Yi:dum Boté.',
    description:
      'According to Mising Agom Kébang (Yelam), after being wedded to Yi:dum Boté, Pédong Na:né created everything on earth — including Do:ni (Abotani), the Do:bí lineage, and several other descendants comprising supernatural entities.',
  },
  {
    id: 'several-descendant',
    label: 'Several Descendant',
    altNames: ['Several Descendants'],
    phase: 'human',
    role: 'Descendants of Pédong Na:né',
    gender: null,
    parents: ['pedong'],
    children: [],
    summary: 'Pedong Na:né, who is called great mother, had many offsprings',
    description: 'Pedong Na:né, who is called great mother, had many offsprings',
  },
]

export const MYTHOLOGICAL_NODE_MAP = Object.fromEntries(
  MYTHOLOGICAL_NODES.map((node) => [node.id, node])
)

export const MYTHOLOGICAL_ORDER = MYTHOLOGICAL_NODES.map((n) => n.id)

export function getGraphAncestors(nodeMap, nodeId, visited = new Set()) {
  const node = nodeMap[nodeId]
  if (!node) return visited
  for (const pid of node.parents) {
    if (!visited.has(pid)) {
      visited.add(pid)
      getGraphAncestors(nodeMap, pid, visited)
    }
  }
  return visited
}

export function getGraphDescendants(nodeMap, nodeId, visited = new Set()) {
  const node = nodeMap[nodeId]
  if (!node) return visited
  for (const cid of node.children) {
    if (!visited.has(cid)) {
      visited.add(cid)
      getGraphDescendants(nodeMap, cid, visited)
    }
  }
  return visited
}

export function getAncestors(nodeId, visited = new Set()) {
  return getGraphAncestors(MYTHOLOGICAL_NODE_MAP, nodeId, visited)
}

export function getDescendants(nodeId, visited = new Set()) {
  return getGraphDescendants(MYTHOLOGICAL_NODE_MAP, nodeId, visited)
}

// ---------------------------------------------------------------------------
// Kumbang Opín Genealogy — Source: Kumbang Ope: Kébang
// ---------------------------------------------------------------------------

export const KUMBANG_NODES = [
  // Part I: Do:ni -> Kumbang (with collateral branches)
  { id: 'doni', label: 'Do:ni', bracketLabel: '(Abotani)', section: 'ancestry', role: 'First Human Ancestor', parents: [], children: ['nibo'], note: 'Mythical first human ancestor from whom the lineage descends.' },
  { id: 'nibo', label: 'Ni:bo', section: 'ancestry', role: 'Generation 2', parents: ['doni'], children: ['bomi-top'], note: 'Descends from Do:ni.' },
  { id: 'bomi-top', label: 'Bomi', section: 'ancestry', role: 'Generation 3', parents: ['nibo'], children: ['minyong'], note: 'Descends from Ni:bo.' },
  { id: 'minyong', label: 'Minyong', section: 'ancestry', role: 'Generation 4', parents: ['bomi-top'], children: ['nyobo'], note: 'Descends from Bomi. By lineage, the Kumbang clan is closely related to the Minyong Adi subtribe of Arunachal Pradesh.' },
  { id: 'nyobo', label: 'Nyo:bo', section: 'ancestry', role: 'Generation 5', parents: ['minyong'], children: ['bori', 'bokar', 'bogen', 'bokung', 'botung', 'bomi-nyobo', 'bonung'], note: 'Branches into seven lines: Bori, Bokar, Bogen, Bokung, Botung, Bomi, and Bonung.' },

  { id: 'bori', label: 'Bori', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },
  { id: 'bokar', label: 'Bokar', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },
  { id: 'bogen', label: 'Bogen', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },
  { id: 'bokung', label: 'Bokung', section: 'ancestry', role: 'Main Line · Generation 6', parents: ['nyobo'], children: ['kuri', 'kuming'], note: 'In some traditions also known as "Lokung". Continues the direct line toward Ku:míng.' },
  { id: 'botung', label: 'Botung', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },
  { id: 'bomi-nyobo', label: 'Bomi', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },
  { id: 'bonung', label: 'Bonung', section: 'ancestry', role: 'Branch from Nyo:bo', parents: ['nyobo'], children: [], note: 'Collateral branch descending from Nyo:bo.' },

  { id: 'kuri', label: 'Ku:ri', section: 'ancestry', role: 'Branch from Bokung', parents: ['bokung'], children: [], note: 'Branch descending from Bokung alongside Ku:míng.' },
  { id: 'kuming', label: 'Ku:míng', section: 'ancestry', role: 'Main Line · Generation 7', parents: ['bokung'], children: ['mibang', 'mije', 'mingkeng'], note: 'Branches into Mí:bang, Mí:jé, and Míngkéng.' },

  { id: 'mibang', label: 'Mí:bang', section: 'ancestry', role: 'Main Line · Generation 8', parents: ['kuming'], children: ['baling', 'bate-baling'], note: 'Descends from Ku:míng and branches into Ba:líng and Ba:té.' },
  { id: 'mije', label: 'Mí:jé', section: 'ancestry', role: 'Branch from Ku:míng', parents: ['kuming'], children: [], note: 'Branch descending from Ku:míng alongside Mí:bang and Míngkéng.' },
  { id: 'mingkeng', label: 'Míngkéng', section: 'ancestry', role: 'Branch from Ku:míng', parents: ['kuming'], children: [], note: 'Branch descending from Ku:míng alongside Mí:bang and Mí:jé.' },

  { id: 'baling', label: 'Ba:líng', section: 'ancestry', role: 'Main Line · Generation 9', parents: ['mibang'], children: ['lingu'], note: 'Descends from Mí:bang and leads to Lí:ngu.' },
  { id: 'bate-baling', label: 'Ba:té', section: 'ancestry', role: 'Branch from Mí:bang', parents: ['mibang'], children: [], note: 'Branch descending from Mí:bang alongside Ba:líng.' },

  { id: 'lingu', label: 'Lí:ngu', section: 'ancestry', role: 'Main Line · Generation 10', parents: ['baling'], children: ['nguri', 'ngudong'], note: 'Descends from Ba:líng and branches into Nguri and Ngudong.' },

  { id: 'nguri', label: 'Nguri', section: 'ancestry', role: 'Main Line · Generation 11', parents: ['lingu'], children: ['riji', 'rikom', 'rite', 'ripang-nguri'], note: 'Branches into Ri:ji, Ri:kom, Ri:té, and Ri:pang.' },
  { id: 'ngudong', label: 'Ngudong', section: 'ancestry', role: 'Branch from Lí:ngu', parents: ['lingu'], children: [], note: 'Branch descending from Lí:ngu alongside Nguri.' },

  { id: 'riji', label: 'Ri:ji', section: 'ancestry', role: 'Main Line · Generation 12', parents: ['nguri'], children: ['jilong'], note: 'Continues the direct line from Nguri through Jilong.' },
  { id: 'rikom', label: 'Ri:kom', section: 'ancestry', role: 'Branch from Nguri', parents: ['nguri'], children: [], note: 'Branch descending from Nguri.' },
  { id: 'rite', label: 'Ri:té', section: 'ancestry', role: 'Branch from Nguri', parents: ['nguri'], children: [], note: 'Branch descending from Nguri.' },
  { id: 'ripang-nguri', label: 'Ri:pang', section: 'ancestry', role: 'Branch from Nguri', parents: ['nguri'], children: ['pangkir', 'pame', 'pamin', 'papun'], note: 'Branch from Nguri dividing into Pangkír, Pa:me, Pa:mín, and Pa:pun.' },

  { id: 'pangkir', label: 'Pangkír', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-nguri'], children: [], note: 'Descends from Ri:pang (Nguri branch).' },
  { id: 'pame', label: 'Pa:me', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-nguri'], children: [], note: 'Descends from Ri:pang (Nguri branch).' },
  { id: 'pamin', label: 'Pa:mín', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-nguri'], children: [], note: 'Descends from Ri:pang (Nguri branch).' },
  { id: 'papun', label: 'Pa:pun', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-nguri'], children: [], note: 'Descends from Ri:pang (Nguri branch).' },

  { id: 'jilong', label: 'Jilong', section: 'ancestry', role: 'Main Line · Generation 13', parents: ['riji'], children: ['lori'], note: 'Descends from Ri:ji and leads to Lo:ri.' },
  { id: 'lori', label: 'Lo:ri', section: 'ancestry', role: 'Main Line · Generation 14', parents: ['jilong'], children: ['rikum', 'ripang-lori', 'ringgang'], note: 'Branches into Ri:kum (leading to Kumbang), Ri:pang, and Ringgang.' },

  { id: 'rikum', label: 'Ri:kum', section: 'ancestry', role: 'Main Line · Generation 15', parents: ['lori'], children: ['kumbang'], note: 'Direct progenitor of Kumbang.' },
  { id: 'ripang-lori', label: 'Ri:pang', section: 'ancestry', role: 'Branch from Lo:ri', parents: ['lori'], children: ['padun', 'palong', 'pakam'], note: 'Branch from Lo:ri dividing into Pa:dun, Pa:long, and Pa:kam.' },
  { id: 'ringgang', label: 'Ringgang', section: 'ancestry', role: 'Branch from Lo:ri', parents: ['lori'], children: ['gami', 'gamang'], note: 'Branch from Lo:ri dividing into Ga:mí and Ga:mang.' },

  { id: 'padun', label: 'Pa:dun', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-lori'], children: [], note: 'Descends from Ri:pang (Lo:ri branch).' },
  { id: 'palong', label: 'Pa:long', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-lori'], children: [], note: 'Descends from Ri:pang (Lo:ri branch).' },
  { id: 'pakam', label: 'Pa:kam', section: 'ancestry', role: 'Descendant of Ri:pang', parents: ['ripang-lori'], children: [], note: 'Descends from Ri:pang (Lo:ri branch).' },
  { id: 'gami', label: 'Ga:mí', section: 'ancestry', role: 'Descendant of Ringgang', parents: ['ringgang'], children: [], note: 'Descends from Ringgang (Lo:ri branch).' },
  { id: 'gamang', label: 'Ga:mang', section: 'ancestry', role: 'Descendant of Ringgang', parents: ['ringgang'], children: [], note: 'Descends from Ringgang (Lo:ri branch).' },

  // Bridge & Part II: Kumbang -> Descendants
  { id: 'kumbang', label: 'Kumbang', section: 'descendants', role: 'Clan Progenitor', parents: ['rikum'], children: ['bate-kumbang'], highlight: true, note: 'Ancestral founder of the Kumbang Opín, descending from Ri:kum and continuing through Ba:té.' },
  { id: 'bate-kumbang', label: 'Ba:té', section: 'descendants', role: 'Descendant Generation 1', parents: ['kumbang'], children: ['tesor'], note: 'First generation recorded directly under Kumbang.' },
  { id: 'tesor', label: 'Tésor', section: 'descendants', role: 'Descendant Generation 2', parents: ['bate-kumbang'], children: ['sorogang'], note: 'Descends from Ba:té.' },
  { id: 'sorogang', label: 'Sorogang', section: 'descendants', role: 'Descendant Generation 3', parents: ['tesor'], children: ['gatong'], note: 'Descends from Tésor.' },
  { id: 'gatong', label: 'Ga:tong', section: 'descendants', role: 'Descendant Generation 4', parents: ['sorogang'], children: ['toling'], note: 'Descends from Sorogang.' },
  { id: 'toling', label: 'To:líng', section: 'descendants', role: 'Descendant Generation 5', parents: ['gatong'], children: ['lilo'], note: 'Descends from Ga:tong.' },
  { id: 'lilo', label: 'Lí:lo', section: 'descendants', role: 'Descendant Generation 6', parents: ['toling'], children: ['loki', 'loling'], note: 'Descends from To:líng and branches into Loki and Lolíng.' },
  { id: 'loki', label: 'Loki', section: 'descendants', role: 'Descendant Branch', parents: ['lilo'], children: [], note: 'Branch descending from Lí:lo.' },
  { id: 'loling', label: 'Lolíng', section: 'descendants', role: 'Descendant Branch', parents: ['lilo'], children: [], note: 'Branch descending from Lí:lo alongside Loki.' },
]

export const KUMBANG_NODE_MAP = Object.fromEntries(
  KUMBANG_NODES.map((node) => [node.id, node])
)

export const KUMBANG_ORDER = KUMBANG_NODES.map((n) => n.id)

// ---------------------------------------------------------------------------
// Clan genealogy helpers & registry for /genealogy/:clan
// ---------------------------------------------------------------------------

export function normalizeSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/:/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getClanSlug(clan) {
  if (!clan) return ''
  const primaryLegal = String(clan.legalSpelling || '')
    .split(',')[0]
    .trim()
  return normalizeSlug(primaryLegal || clan.misingName)
}

export const SIDEBAR_FEATURED_SLUGS = ['kumbang', 'doley']

export function findClanBySlug(rawSlug) {
  const target = normalizeSlug(rawSlug)
  if (!target) return null

  for (const clan of clansData) {
    if (getClanSlug(clan) === target) return clan
  }
  for (const clan of clansData) {
    if (normalizeSlug(clan.misingName) === target) return clan
  }
  for (const clan of clansData) {
    const variants = String(clan.legalSpelling || '')
      .split(',')
      .map((s) => normalizeSlug(s.trim()))
      .filter(Boolean)
    if (variants.includes(target)) return clan
  }
  return null
}

/**
 * Documented clan genealogies keyed by canonical slug (e.g., 'kumbang', 'doley').
 * Add entries here as clan descendant trees are verified and documented under
 * Odong Kinsulai / community submissions.
 */
export const CLAN_GENEALOGIES = {
  kumbang: {
    documented: true,
    title: 'Kumbang Opín Genealogy',
    source: 'Kumbang Ope: Kébang',
    summary:
      'Ancestral lineage of the Kumbang clan traced from Do:ni (Abotani) through Nyo:bo, Bokung (also known as "Lokung" in some traditions), Ku:míng, Mí:bang, Ba:líng, Lí:ngu, Nguri, Ri:ji, Jilong, Lo:ri, and Ri:kum down to Kumbang, continuing through Ba:té, Tésor, Sorogang, Ga:tong, To:líng, and Lí:lo to Loki and Lolíng.',
    nodes: KUMBANG_NODES,
    nodeMap: KUMBANG_NODE_MAP,
    order: KUMBANG_ORDER,
  },
}

export function getClanGenealogy(rawSlug) {
  const clan = findClanBySlug(rawSlug)
  const slug = clan ? getClanSlug(clan) : normalizeSlug(rawSlug)
  const entry = CLAN_GENEALOGIES[slug] || null

  return {
    clan,
    slug,
    documented: Boolean(entry && entry.documented),
    entry,
  }
}
