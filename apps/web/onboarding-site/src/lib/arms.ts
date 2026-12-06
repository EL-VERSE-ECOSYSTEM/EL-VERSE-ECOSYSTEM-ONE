export const arms = [
  {
    slug: 'elites',
    name: 'ELITES',
    title: 'Learn with direction',
    detail: 'Build your skills with mentors and guided learning paths.',
    logo: '/assets/elites-logo.jpeg',
  },
  {
    slug: 'elcoders',
    name: 'ELCODERS',
    title: 'Make useful things',
    detail: 'Turn ideas into software with a community of builders.',
    logo: '/assets/elcoders-logo.webp',
  },
  {
    slug: 'el-space',
    name: 'EL SPACE',
    title: 'Find your next project',
    detail: 'Meet independent talent and teams ready to work.',
    logo: '/assets/elspace-logo.jpeg',
  },
  {
    slug: 'el-access',
    name: 'EL ACCESS',
    title: 'Start your career',
    detail: 'Find internships, practical experience, and support.',
    logo: '/assets/elaccess-logo.jpeg',
  },
  {
    slug: 'nexel',
    name: 'NEXEL',
    title: 'Connect and share',
    detail: 'Join conversations with people shaping what comes next.',
    logo: '/assets/nexel-logo.jpeg',
  },
] as const;

export type ArmSlug = (typeof arms)[number]['slug'];

export function isArmSlug(value: string | null | undefined): value is ArmSlug {
  return arms.some((arm) => arm.slug === value);
}
