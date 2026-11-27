/**
 * Writes dist/_redirects after the build: addresses that used to work and
 * now live elsewhere. Cloudflare reads this file in front of the static files.
 *
 * Until November 2026 the blog was the whole of mymentor.dev: posts at
 * /<post>/, tags at /tag/<tag>/, the feed at /rss.xml and an about page at
 * /about/. Now the blog is under /blog/ and the first page is the about page.
 * The bundle's own `redirects` are old addresses of posts that were renamed.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const bundle = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'blog.json'), 'utf8'));

const rules = new Map();
const add = (from, to) => {
  for (const variant of from.endsWith('/') ? [from, from.slice(0, -1)] : [from]) {
    if (variant && !rules.has(variant)) rules.set(variant, to);
  }
};

add('/about/', '/');
add('/rss.xml', '/blog/rss.xml');
add('/posts.json', '/blog/');
for (const post of bundle.posts) add(`/${post.slug}/`, `/blog/${post.slug}/`);
for (const { from, to } of bundle.redirects ?? []) {
  add(`/blog/${from}/`, `/blog/${to}/`);
  add(`/${from}/`, `/blog/${to}/`);
}

// Static rules first, then the one with a placeholder.
const lines = [...rules].map(([from, to]) => `${from} ${to} 301`);
lines.push('/tag/:tag/ /blog/tag/:tag/ 301', '/tag/:tag /blog/tag/:tag/ 301');
fs.writeFileSync(path.join(root, 'dist', '_redirects'), `${lines.join('\n')}\n`);
console.log(`Redirects: ${lines.length} rule(s) in dist/_redirects`);
