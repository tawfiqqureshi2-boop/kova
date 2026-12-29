export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  deliverables: string[];
  previewImage: string;
  previewLabel: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'websites',
    index: '01',
    title: 'B2B Websites',
    description:
      'Marketing sites built to explain complex software clearly and turn cold visits into booked calls.',
    deliverables: ['Positioning & copy', 'Responsive design', 'Production frontend', 'CMS handoff'],
    previewImage: '/images/work-vektor.jpg',
    previewLabel: 'Vektor',
  },
  {
    id: 'product',
    index: '02',
    title: 'Product & Web Apps',
    description:
      'Customer portals, onboarding flows, and dashboards that reduce friction and support tickets.',
    deliverables: ['UX audits', 'Interface design', 'Component systems', 'Interactive prototypes'],
    previewImage: '/images/work-lot-nine.jpg',
    previewLabel: 'Lot Nine Denim',
  },
  {
    id: 'brand',
    index: '03',
    title: 'Brand Systems',
    description:
      'Logos, typography, and visual rules that stay consistent across your website, product, and sales decks.',
    deliverables: ['Wordmark & logo', 'Type & color rules', 'Deck templates', 'Launch guidelines'],
    previewImage: '/images/work-halden.jpg',
    previewLabel: 'HALDEN',
  },
  {
    id: 'motion',
    index: '04',
    title: 'Motion & Interactive Craft',
    description:
      'Restrained scroll transitions, smooth navigation, and product visuals that stay fast on mobile.',
    deliverables: ['Smooth scrolling', 'Scroll choreography', 'Custom shaders', 'Speed optimization'],
    previewImage: '/images/work-solen.jpg',
    previewLabel: 'SOLEN',
  },
];
