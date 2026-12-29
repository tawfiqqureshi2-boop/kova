export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'timeline',
    question: 'How long does a typical B2B website take?',
    answer:
      'Most marketing websites ship in six weeks from kickoff to launch. Larger product sites or custom web apps usually run eight to twelve weeks, with a live staging link updated every Friday.',
  },
  {
    id: 'team',
    question: 'Who actually does the design and engineering?',
    answer:
      'The senior designer and frontend engineer you meet on the intro call handle the entire build. We do not hand projects off to junior teams or outside contractors.',
  },
  {
    id: 'copy',
    question: 'Do you help write and tighten the website copy?',
    answer:
      'Yes. Clear structure and plain writing do most of the conversion work, so we map headlines, proof points, and calls to action during week one before moving into visual design.',
  },
  {
    id: 'handoff',
    question: 'What happens after launch? Will we own the code?',
    answer:
      'You own the repository, design files, and domain setup outright. If your team needs to edit pages regularly, we wire up a clean CMS so marketing can publish without touching code.',
  },
  {
    id: 'scope',
    question: 'How do you structure project scope and billing?',
    answer:
      'Every project is scoped on a fixed timeline and clear deliverable list before we start. You know the exact schedule, milestones, and payment stages up front with no surprise hourly invoices.',
  },
  {
    id: 'support',
    question: 'Do you stay on after the site goes live?',
    answer:
      'Every launch includes 30 days of direct support for small tweaks, tracking checks, and bug fixes. Teams that ship frequent campaigns also keep us on a lightweight monthly retainer.',
  },
];
