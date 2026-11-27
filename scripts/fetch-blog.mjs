/**
 * Brings the blog's posts into the build. Runs before every `npm run build`,
 * and by hand as `npm run blog:fetch`.
 *
 * The posts are written by hand on a Supernote and published as data by the
 * manuscris repository (its site `mymentor-dev`, `publicare: date`). This
 * downloads that data: content.json goes to src/data/blog.json and the
 * handwritten pages to public/blog/, so they are served at
 * /blog/<post>/pagina-01.png. Neither is committed.
 *
 * Where the data is: `source` in blog.lock.json, or BLOG_CONTENT_URL, which
 * may also be a folder on this computer (a bundle built locally with
 * `SITE=mymentor-dev npm run build` in manuscris/engine, i.e. dist/mymentor-dev).
 *
 * If the data cannot be fetched or is not what this code understands, the
 * build stops, so a site with its blog missing is never deployed.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const lock = JSON.parse(fs.readFileSync(path.join(root, 'blog.lock.json'), 'utf8'));
const source = (process.env.BLOG_CONTENT_URL || lock.source).replace(/\/+$/, '');
const isRemote = /^https?:\/\//.test(source);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SAFE_FILE = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*\.png$/;

async function read(file) {
  if (!isRemote) return fs.readFileSync(path.resolve(source, file));
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(`${source}/${file}`, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
  throw new Error(`${source}/${file}: ${lastError?.message ?? lastError}`);
}

function check(bundle) {
  if (!bundle || bundle.format !== 1 || !Array.isArray(bundle.posts) || typeof bundle.version !== 'string') {
    throw new Error(`content.json is not a manuscris bundle this site understands (format ${bundle?.format})`);
  }
  for (const post of bundle.posts) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(post.slug ?? '')) throw new Error(`a post has the address "${post.slug}"`);
  }
  return bundle;
}

function files(bundle) {
  const all = [];
  for (const post of bundle.posts) {
    if (post.titleImage) all.push(post.titleImage.file);
    for (const page of post.pages) all.push(page.file);
  }
  for (const file of all) if (!SAFE_FILE.test(file)) throw new Error(`unexpected file name in the bundle: ${file}`);
  return all;
}

const bundle = check(JSON.parse((await read('content.json')).toString('utf8')));

// Everything is downloaded before anything is replaced, so a failure leaves
// the last good copy in place.
const images = new Map();
for (const file of files(bundle)) {
  const data = await read(file);
  if (!data.subarray(0, PNG.length).equals(PNG)) throw new Error(`${file} is not a PNG image`);
  images.set(file, data);
}

const media = path.join(root, 'public', 'blog');
fs.rmSync(media, { recursive: true, force: true });
for (const [file, data] of images) {
  const target = path.join(media, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
}
fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'data', 'blog.json'), `${JSON.stringify(bundle, null, 2)}\n`);

console.log(`Blog: ${bundle.posts.length} post(s), ${images.size} image(s), version ${bundle.version}, from ${source}`);
