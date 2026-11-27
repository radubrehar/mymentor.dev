import { SITE, allTags, postUrl, posts, tagUrl } from '../lib/blog.js';

export function GET() {
  const newest = posts[0]?.date;
  const entries = [
    { loc: '/', lastmod: newest },
    { loc: '/blog/', lastmod: newest },
    ...posts.map((post) => ({ loc: postUrl(post.slug), lastmod: (post.updatedAt ?? post.date).slice(0, 10) })),
    ...allTags().map((tag) => ({ loc: tagUrl(tag.slug), lastmod: tag.posts[0]?.date })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${SITE.origin}${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
