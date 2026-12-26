// Donation transparency log for Mising Archives.
//
// HOW THIS WORKS
// Add one object to `donationsData` for each donation received, and one
// object to `expensesData` for each thing the money was spent on. The
// Donations page reads both lists and shows running totals automatically —
// same pattern as src/data/books.js and src/data/articles.js.
//
// DONATION FIELDS
// name        donor's name, shown as given
// anonymous   true hides the name and shows "Anonymous" instead —
//             set this if a donor asks not to be named
// amount      number, in INR (no symbols/commas)
// date        'YYYY-MM-DD'
// note        optional short note, e.g. "For book archival"
//
// EXPENSE FIELDS
// description  what the money was spent on
// amount       number, in INR
// date         'YYYY-MM-DD'
// category     'Infrastructure' | 'Archival' | 'Other' (or your own)
// Simple on/off switch for accepting new donations. Flip `paused` to false
// once the balance runs low again — no other file needs to change.
export const donationStatus = {
  paused: false,
  message: '',
}

// Mising Archives is run by core members of TMSK and shares its treasury.
export const treasuryPartner = {
  name: 'Takam Mising Sisang Kebang',
  short: 'TMSK',
  url: 'https://sisangkebang.in',
}

export const donationsData = [
  {
    name: 'Nabajit Pamegam',
    anonymous: false,
    amount: 50,
    date: '2026-07-01', 
    note: '',
  },
  {
    name: 'Bikash Mili',
    anonymous: false,
    amount: 200,
    date: '2026-07-01', 
    note: '',
  },

  {
    name: 'Oyir Patir',
    anonymous: false,
    amount: 200,
    date: '2026-07-04', 
  },
  {
    name: 'Runaway Lady',
    anonymous: false,
    amount: 1000,
    date: '2026-07-04', 
  },
  {
    name: 'A.R Takoe',
    anonymous: false,
    amount: 27,
    date: '2026-07-05',
  },
  {
    name: 'Aditya Takar Doley',
    anonymous: false,
    amount: 20,
    date: '2026-07-05',
  },
  {
    name: 'Junish Pao',
    anonymous: false,
    amount: 21,
    date: '2026-12-26',
  },
  {
    name: 'Gumin Pegu',
    anonymous: false,
    amount: 26,
    date: '2026-12-26',
  },
  {name: 'Raghunath Mili',
    anonymous:false,
    amount: 51,
    date: '2026-12-26',
  }
]

export const expensesData = [
  {
    description: 'Domain registration — misingarchives.co.in (Year 1)',
    amount: 116.82,
    date: '2026-07-02', // TODO: replace with actual registration date
    category: 'Infrastructure',
  },
  {
    description: 'Mising Folklore by Jahawar Jyoti Kuli + shipping',
    amount: 142,
    date: '2026-07-24',
    category: 'Archival',
  },
  {
    description: 'TMSK Art competition spendings',
    amount: 600,
    date: '2026-09-07',
    category: 'organisational',
    url: 'https://www.sisangkebang.in/events',
  },
  {
    description: 'Handloom Motif & Textile Pixel Art Internship stipend (allocated)',
    amount: 1000,
    date: '2026-12-26',
    category: 'Archival',
  },
]