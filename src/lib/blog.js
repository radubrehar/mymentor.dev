/**
 * The blog's posts, as scripts/fetch-blog.mjs left them in src/data/blog.json.
 * Build time only: pages take what they need from here.
 */
import fs from 'node:fs';
import path from 'node:path';

export const SITE = {
  origin: 'https://mymentor.dev',
  name: 'mymentor.dev',
  author: 'Radu Brehar',
  description: 'Helping you be a better developer and human',
  // Where the reviews come from; sessions are no longer booked there.
  codementor: 'https://www.codementor.io/@radubrehar',
};

const file = path.resolve('src/data/blog.json');
const EMPTY = { version: '', posts: [], redirects: [] };

/** The whole bundle; an empty blog when it has not been fetched yet. */
export const blog = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : EMPTY;

export const posts = blog.posts;

export const postUrl = (slug) => `/blog/${slug}/`;
export const tagUrl = (slug) => `/blog/tag/${slug}/`;
export const imageUrl = (file) => `/blog/${file}`;

/** "26 November 2026"; the date is a calendar day, so no time zone applies. */
export function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Every tag with its posts, by name. */
export function allTags() {
  const tags = new Map();
  for (const post of posts) {
    for (const tag of post.tags) {
      if (!tags.has(tag.slug)) tags.set(tag.slug, { ...tag, posts: [] });
      tags.get(tag.slug).posts.push(post);
    }
  }
  return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** What a page's picture says in words: which page, and how it begins. */
export function pageAlt(page, total) {
  const label = total > 1 ? `Handwritten page ${page.number} of ${total}` : 'Handwritten page';
  const flat = page.text.replace(/\s+/g, ' ').trim();
  if (!flat) return label;
  if (flat.length <= 160) return `${label}: ${flat}`;
  const cut = flat.slice(0, 160);
  const end = Math.max(cut.lastIndexOf(' '), 130);
  return `${label}: ${cut.slice(0, end).replace(/[\s,;:–-]+$/, '')}…`;
}

export function excerpt(text, limit = 170) {
  const flat = String(text).replace(/\s+/g, ' ').trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), limit - 30)).replace(/[\s,;:–-]+$/, '')}…`;
}

export const escapeXml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
