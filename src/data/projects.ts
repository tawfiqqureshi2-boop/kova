export type ProjectCategory = 'B2B & SaaS' | 'Brand & Flagship';

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  clientType: string;
  industry: string;
  year: string;
  category: ProjectCategory;
  summary: string;
  challenge: string;
  execution: string;
  deliverables: string[];
  metrics: ProjectMetric[];
  cover: string;
  coverAlt: string;
  url: string;
  scopeId: string;
}

export const PROJECT_FILTERS: ReadonlyArray<'All' | ProjectCategory> = [
  'All',
  'B2B & SaaS',
  'Brand & Flagship',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'vektor',
    index: '01',
    title: 'Vektor',
    clientType: 'Workflow Automation Platform',
    industry: 'AI & SaaS',
    year: '2026',
    category: 'B2B & SaaS',
    summary:
      'A launch site for an operations tool that shows how the product connects to existing software on the first scroll.',
    challenge:
      'Ops managers kept bouncing because the old homepage talked in broad slogans instead of showing what the tool plugged into.',
    execution:
      'We replaced the vague copy with a working visual of the workflow and two clear paths: start a trial or book a demo.',
    deliverables: ['Product demo visual', 'Launch site', 'UI components', 'Frontend code'],
    metrics: [
      { value: '+72%', label: 'More self-serve trial signups' },
      { value: '2.6×', label: 'Qualified ops demo bookings' },
    ],
    cover: '/images/work-vektor.jpg',
    coverAlt: 'Vektor operations software launch site',
    url: 'https://vektor-gamma-green.vercel.app/',
    scopeId: 'motion',
  },
  {
    id: 'solen',
    index: '02',
    title: 'SOLEN',
    clientType: 'Architectural Eyewear House',
    industry: 'Hardware & 3D Web',
    year: '2025',
    category: 'Brand & Flagship',
    summary:
      'An online lookbook for an eyewear maker where frame thickness, lens tint, and sizing are visible up close.',
    challenge:
      'Standard catalog thumbnails flattened the frames out. Shoppers could not tell why these glasses cost more than mall brands.',
    execution:
      'We built an interactive frame viewer that tilts subtly as you move, backed by millimeter specs that read well on a phone.',
    deliverables: ['Interactive viewer', 'Brand site', 'Art direction', 'Mobile build'],
    metrics: [
      { value: '3.4×', label: 'Longer time inspecting frames' },
      { value: '+61%', label: 'More collection inquiries' },
    ],
    cover: '/images/work-solen.jpg',
    coverAlt: 'SOLEN eyewear interactive lookbook',
    url: 'https://solen-flagship.vercel.app/',
    scopeId: 'motion',
  },
  {
    id: 'halden',
    index: '03',
    title: 'HALDEN',
    clientType: 'Small-Batch Leather Workshop',
    industry: 'Craft & E-Commerce',
    year: '2025',
    category: 'Brand & Flagship',
    summary:
      'A workshop site and custom order form for a small leather studio in Scandinavia.',
    challenge:
      'Off-the-shelf store templates made a two-person workshop look like a dropshipper and buried the eight-week build wait.',
    execution:
      'We led with close-up hide photography, stated lead times plainly on each piece, and wired up a simple commission form.',
    deliverables: ['Brand direction', 'Workshop site', 'Order inquiry flow', 'Mobile build'],
    metrics: [
      { value: '2.9×', label: 'More custom order requests' },
      { value: '+54%', label: 'Longer time reading product stories' },
    ],
    cover: '/images/work-halden.jpg',
    coverAlt: 'HALDEN leather workshop website',
    url: 'https://halden-flagship.vercel.app/',
    scopeId: 'brand',
  },
  {
    id: 'lot-nine',
    index: '04',
    title: 'Lot Nine Denim',
    clientType: 'Raw Denim Label',
    industry: 'Commerce',
    year: '2025',
    category: 'Brand & Flagship',
    summary:
      'A raw denim store built around fabric weight, cut measurements, and small seasonal runs.',
    challenge:
      'Repeat buyers had to click past three promo popups just to check rise measurements and fabric ounces.',
    execution:
      'We stripped out the banners and put category filters, fit notes, and stock status right where shoppers look first.',
    deliverables: ['Visual identity', 'Online store', 'Category filters', 'Component kit'],
    metrics: [
      { value: '3.1×', label: 'Faster product discovery' },
      { value: '+48%', label: 'Higher mobile checkout rate' },
    ],
    cover: '/images/work-lot-nine.jpg',
    coverAlt: 'Lot Nine Denim online store layout',
    url: 'https://lot-nine-lake.vercel.app/',
    scopeId: 'product',
  },
];
