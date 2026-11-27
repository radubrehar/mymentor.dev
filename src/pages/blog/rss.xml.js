import { SITE, escapeXml, postUrl, posts } from '../../lib/blog.js';

/** The blog's feed: every post, with its transcript as the content. */
export function GET() {
  const items = posts.map((post) => {
    const url = `${SITE.origin}${postUrl(post.slug)}`;
    const html = post.pages.map((page) => page.html).filter(Boolean).join('\n');
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T08:00:00Z`).toUTCString()}</pubDate>
      ${post.tags.map((tag) => `<category>${escapeXml(tag.name)}</category>`).join('')}
      <description>${escapeXml(post.summary)}</description>
      <content:encoded><![CDATA[${html.replaceAll(']]>', ']]&gt;')}]]></content:encoded>
    </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>mymentor.dev blog</title>
    <link>${SITE.origin}/blog/</link>
    <atom:link href="${SITE.origin}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(SITE.description)}</description>
    <language>en</language>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
