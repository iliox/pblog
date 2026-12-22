import { getCollection } from 'astro:content';

export const site = {
  name: 'Nishant Thakur',
  role: 'Senior Machine Learning Engineer at Coinbase',
  description: 'Nishant Thakur writes about AI agents, LLMs and machine learning.',
  links: [
    { label: 'GitHub', href: 'https://github.com/iliox' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nishantthakuriitkgp/' },
  ],
};

export const getPosts = async () =>
  (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
