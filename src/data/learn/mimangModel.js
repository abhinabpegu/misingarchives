export const MIMANG_MODEL_SOURCE = 'Dr. Jawahar Jyoti Kuli, Mising Folklore'

export const GAI_GAMIG_ROOT = {
  id: 'gai-gamig',
  label: 'Gai gamig',
  meaning: 'Base pattern units whose names reflect their underlying meanings in the Mising language.',
}

export const GAI_GAMIG_CHILDREN = [
  { id: 'korot-koli', label: 'Korot koli', meaning: 'Korot — a saw.' },
  { id: 'laksin', label: 'Laksin', meaning: 'A finger or a toenail.' },
  { id: 'meyab', label: 'Méyab', meaning: 'A type of fan.' },
  { id: 'koligai', label: 'Koligai', meaning: 'A distinct type of Gai gamig pattern design.' },
  { id: 'tayob', label: 'Tayob', meaning: 'A scorpion.' },
  { id: 'yammig', label: 'Yammig', meaning: 'A distinct type of Gai gamig pattern design.' },
]

export const ALAM_BRANCHES = [
  {
    id: 'kesikonggar',
    label: 'Ke:sikonggar',
    meaning: 'A type of alam (system of graphs).',
    children: [
      {
        id: 'punbug',
        label: 'Punbug',
        meaning: 'Geometric and coin-inspired motif group under Ke:sikonggar.',
        children: [
          { id: 'keteri', label: 'Keteri', meaning: 'Designs of geometrical area, flowers, etc.' },
          { id: 'takar-p', label: 'Takar', meaning: 'A design of stars.' },
          { id: 'adoli-p', label: 'Adoli:', meaning: 'A design of a fifty paise coin.' },
          { id: 'iki', label: 'Iki:', meaning: 'A design of a twenty-five paise coin.' },
          { id: 'dosnoya', label: 'Dosnoya', meaning: 'A design of a ten paise coin.' },
        ],
      },
    ],
  },
  {
    id: 'duksub-dugjor',
    label: 'Duksub-dugjor',
    meaning: 'Graphic lines converging and diverging to a particular point in horizontal direction.',
    children: [
      { id: 'kebyir', label: 'Kebyir', meaning: 'A type of alam at the borders of a cloth.' },
    ],
  },
  {
    id: 'geryi-gersang',
    label: 'Géryi Gersang',
    meaning: 'A type of alam (system of graphs).',
    children: [
      { id: 'kebgur', label: 'Kebgur', meaning: 'A type of alam at the borders of a cloth.' },
    ],
  },
  {
    id: 'dugyi-duksang',
    label: 'Dugyi Duksang',
    meaning: 'Graphic lines converging and diverging to a particular point in up & down direction.',
    children: [
      { id: 'tigur', label: 'Tígur', meaning: 'A type of alam at the borders of a cloth.' },
      {
        id: 'gorge-tignam',
        label: 'Gorge: tignam',
        meaning: 'A type of alam bordering the principal pattern horizontally at both sides.',
      },
    ],
  },
  {
    id: 'kingkub-kilab',
    label: 'Kingkub-ki:lab',
    meaning: 'A pattern of repetition at regular intervals.',
    children: [
      {
        id: 'appun-root',
        label: 'Appun',
        meaning: 'Floral and pictorial motif branch under Kingkub-ki:lab.',
        subBranches: [
          {
            id: 'appun-floral',
            label: 'Appun',
            meaning: 'Floral and geometric motifs.',
            items: [
              { id: 'ngosig', label: 'Ngosíg', meaning: 'A design of a fish shell.' },
              { id: 'bame', label: 'Ba:me:', meaning: 'Pa:me: appun — a design of orchid flowers.' },
              { id: 'marsang', label: 'Marsang', meaning: 'Marsang appun — a design of vegetable flowers.' },
              { id: 'adoli-a', label: 'Adoli', meaning: 'A design of a fifty paise coin.' },
              { id: 'punjer', label: 'Punjer', meaning: 'Traditional woven flower/star motif.' },
              { id: 'takar-a', label: 'Takar', meaning: 'A design of stars.' },
              { id: 'appun-leaf', label: 'Appun', meaning: 'Flower motif design.' },
              { id: 'babori', label: 'Babori', meaning: 'Babori appun — a design of a plant flower.' },
            ],
          },
          {
            id: 'moimang',
            label: 'Moimang',
            meaning: 'A picture or a photo (figurative weaving motifs).',
            items: [
              { id: 'popir', label: 'Po:pir', meaning: 'A butterfly.' },
              { id: 'dumsung', label: 'Dumsung', meaning: 'A deer.' },
              { id: 'basoni', label: 'Basoni', meaning: 'Nasoni — a dancing lady.' },
              { id: 'ebong', label: 'Ébong', meaning: 'A wicker hat used as an umbrella.' },
              { id: 'tode', label: 'To:de:', meaning: 'A peacock.' },
              { id: 'tasang', label: 'Ta:sang', meaning: "Ta:sang akang — a weaver bird's nest." },
              { id: 'peki', label: 'Péki', meaning: 'A dove.' },
              { id: 'site', label: 'Sité', meaning: 'An elephant.' },
              {
                id: 'tajmohol',
                label: 'Tajmohol',
                meaning: 'Tasmohol — the Taj Mahal.',
                children: [
                  { id: 'sandrongar', label: 'Sandronga:r', meaning: 'Sondronga:r — a kind of necklace.' },
                  { id: 'mokorang', label: 'Mokorang', meaning: 'Mokora — a spider.' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const ALL_MIMANG_MODEL_NODES = (() => {
  const map = new Map()
  const add = (node, group) => {
    map.set(node.id, { ...node, group })
  }
  add(GAI_GAMIG_ROOT, 'Gai gamig')
  GAI_GAMIG_CHILDREN.forEach((n) => add(n, 'Gai gamig'))
  ALAM_BRANCHES.forEach((branch) => {
    add(branch, 'Alam')
    branch.children?.forEach((child) => {
      add(child, `Alam · ${branch.label}`)
      child.children?.forEach((leaf) => add(leaf, `Alam · ${branch.label} → ${child.label}`))
      child.subBranches?.forEach((sub) => {
        add(sub, `Alam · ${branch.label} → ${child.label}`)
        sub.items?.forEach((item) => {
          add(item, `${sub.label} (${branch.label})`)
          item.children?.forEach((nested) => add(nested, `${sub.label} → ${item.label}`))
        })
      })
    })
  })
  return map
})()
