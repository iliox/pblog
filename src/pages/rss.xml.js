import rss from '@astrojs/rss';
import { site, getPosts } from '../data/site';

export async function GET(context) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site,
    items: (await getPosts()).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/blog/${p.id}/`,
    })),
  });
}
