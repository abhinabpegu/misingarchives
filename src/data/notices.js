// Archive of public notices, calls, internships, and announcements from Mising Archives.
//
// HOW THIS WORKS
// Add an object to `noticesData` for each notice or announcement.
// Newest items should appear first (or they are sorted by `publishedDate` descending).
//
// FIELDS
// id             unique string slug
// title          headline of the notice
// type           'Internship' | 'Announcement' | 'Event' | 'Call'
// status         'Open' | 'Closed' | 'Archived'
// publishedDate  'YYYY-MM-DD'
// deadline       optional string, e.g. 'December 25, 2026'
// period         optional string, e.g. 'December 28, 2026 – January 28, 2027 (1 Month)'
// summary        short 1-2 sentence overview
// intro          optional longer intro paragraph
// details        optional array of { label, value }
// sections       optional array of { heading, items: string[] }
// contactEmail   optional contact email string

export const noticesData = [
  {
    id: 'handloom-motif-pixel-art-internship-2026',
    title: 'Handloom Motif & Textile Pixel Art Internship',
    type: 'Internship',
    status: 'Closed',
    publishedDate: '2026-12-19',
    deadline: 'December 25, 2026',
    period: 'December 28, 2026 – January 28, 2027 (1 Month)',
    summary:
      '1-month remote paid internship translating 30–40 traditional Mising handloom motifs into grid-accurate pixel art.',
    intro:
      'We invited students from Textile Design, Handloom, Fine Arts, and Visual Communication backgrounds (or anyone with a strong eye for traditional patterns) to join Mising Archives (affiliated with Takam Mising Sí:sang Kébang) for a 1-month creative internship.',
    details: [
      { label: 'Internship Period', value: 'December 28, 2026 – January 28, 2027 (1 Month)' },
      { label: 'Mode', value: 'Remote / Flexible' },
      { label: 'Type', value: 'Paid Internship' },
      { label: 'Last Date to Apply', value: 'December 25, 2026 (Applications closed)' },
      {
        label: 'Eligibility',
        value:
          'Open to all students interested in textile design, handloom art, surface pattern design, or pixel art.',
      },
      { label: 'Stipend', value: 'Rs. 1,000' },
    ],
    sections: [
      {
        heading: 'What Interns Do',
        items: [
          'Study the geometry, symmetry, and traditional weaving structures of 30–40 Mising handloom motifs.',
          'Translate these woven patterns into crisp, grid-accurate pixel art (mirroring the warp-and-weft logic of handloom graphs).',
        ],
      },
      {
        heading: 'What Interns Receive',
        items: [
          'An official Internship Certificate from Mising Archives (affiliated with Takam Mising Sí:Sang Kébang).',
          'Full Artist Credit & Portfolio Visibility: Recreated motifs showcased on misingarchives.co.in and featured across our promotional posts and videos with proper credit.',
          'Hands-on practice translating real indigenous handloom motifs into clean digital graph/pixel artwork.',
        ],
      },
    ],
    contactEmail: 'contact@misingarchives.co.in',
  },
]
