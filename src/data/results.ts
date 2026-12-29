export interface ResultMetric {
  id: string;
  target: number;
  prefix: string;
  suffix: string;
  decimals: number;
  label: string;
  detail: string;
}

export interface ClientQuote {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
  avatar: string;
}

export const RESULT_METRICS: ResultMetric[] = [
  {
    id: 'shipped',
    target: 60,
    prefix: '',
    suffix: '+',
    decimals: 0,
    label: 'Sites & apps shipped',
    detail: 'Delivered for B2B and founder-led teams since 2019.',
  },
  {
    id: 'inquiry-lift',
    target: 4.6,
    prefix: '',
    suffix: '×',
    decimals: 1,
    label: 'Median inquiry lift',
    detail: 'Measured across client redesigns in the first two quarters.',
  },
  {
    id: 'churn',
    target: 37,
    prefix: '−',
    suffix: '%',
    decimals: 0,
    label: 'Early SaaS churn drop',
    detail: 'After clearing up onboarding and core navigation flows.',
  },
  {
    id: 'senior',
    target: 100,
    prefix: '',
    suffix: '%',
    decimals: 0,
    label: 'Senior-led delivery',
    detail: 'The team on your kickoff call designs and writes the code.',
  },
];

export const CLIENT_QUOTES: ClientQuote[] = [
  {
    id: 'veloris',
    quote:
      '“Reps used to burn ten minutes explaining what we did. After launch, prospects arrived already knowing the product.”',
    author: 'Nadia Lindqvist',
    role: 'VP Marketing',
    company: 'Veloris',
    outcome: '+148% demos',
    avatar: '/images/rev-nadia.jpg',
  },
  {
    id: 'meridian',
    quote:
      '“I expected a redesign to stall our engineers. It didn’t. They cut six signup steps and tickets dropped overnight.”',
    author: 'Tomasz Kowalski',
    role: 'Co-Founder',
    company: 'Meridian Ops',
    outcome: '−37% churn',
    avatar: '/images/rev-tomasz.jpg',
  },
  {
    id: 'northstar',
    quote:
      '“We stopped emailing pricing spreadsheets back and forth. Putting it cleanly on the site paid back in six weeks.”',
    author: 'David Chen',
    role: 'CRO',
    company: 'Northstar',
    outcome: '4.6× growth',
    avatar: '/images/rev-david.jpg',
  },
  {
    id: 'terragrid',
    quote:
      '“They sat with two of our dispatchers before drawing anything. That beat the last three agencies we hired.”',
    author: 'Henrik Solberg',
    role: 'Ops Director',
    company: 'TerraGrid',
    outcome: '+170% leads',
    avatar: '/images/rev-henrik.jpg',
  },
];
