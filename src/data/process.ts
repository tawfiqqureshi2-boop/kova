export interface ProcessStep {
  id: string;
  index: string;
  window: string;
  title: string;
  description: string;
  output: string;
  image: string;
  imageAlt: string;
  iconKey: 'plan' | 'design' | 'build' | 'launch';
  highlights: string[];
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'plan',
    index: '01',
    window: 'Week 1',
    title: 'Plan',
    description:
      'We talk with your team, audit your current site, and map every page and buyer question before designing.',
    output: 'Page map & 6-week schedule',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Minimal studio workspace prepared for project planning',
    iconKey: 'plan',
    highlights: [
      'Kickoff call with stakeholders',
      'Current site & funnel audit',
      'Clear page map and weekly milestones',
    ],
  },
  {
    id: 'design',
    index: '02',
    window: 'Weeks 2–3',
    title: 'Design',
    description:
      'You review real layouts and copy in the browser. We refine structure, hierarchy, and mobile fit together.',
    output: 'Desktop & mobile layouts',
    image:
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Interface layout sketches and design workspace',
    iconKey: 'design',
    highlights: [
      'Desktop and mobile page designs',
      'Plain, conversion-ready copy structure',
      'Interactive component states & tokens',
    ],
  },
  {
    id: 'build',
    index: '03',
    window: 'Weeks 4–5',
    title: 'Build',
    description:
      'We write clean production code, add smooth scrolling and motion, and share a private preview link every Friday.',
    output: 'Weekly live test link',
    image:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Clean frontend code on a dark developer screen',
    iconKey: 'build',
    highlights: [
      'Responsive React & TypeScript codebase',
      'Smooth scroll & motion choreography',
      'Private Friday staging link for feedback',
    ],
  },
  {
    id: 'launch',
    index: '04',
    window: 'Week 6',
    title: 'Launch',
    description:
      'We check every screen size, form, and page speed score, then hand over the codebase and point your domain live.',
    output: 'Live site & 30-day support',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Laptop showing live site metrics and performance checks',
    iconKey: 'launch',
    highlights: [
      'QA across desktop, tablet, and phone',
      'Speed, SEO metadata & form verification',
      'Full repo handoff + 30-day support',
    ],
  },
];
