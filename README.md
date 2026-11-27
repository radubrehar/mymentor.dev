# mymentor.dev

Radu Brehar's mentoring page, and the handwritten blog at
[mymentor.dev/blog](https://mymentor.dev/blog/).

A static [Astro](https://astro.build) site, served by Cloudflare as a Worker
with static assets on the `mymentor.dev` custom domain (`wrangler.jsonc`).

## The blog

The posts are written by hand on a Supernote and published by the
[manuscris](https://github.com/radubrehar/manuscris) repository, whose site
`mymentor-dev` is set to `publicare: date`: it publishes the posts as data
(`content.json` plus the handwritten pages as images) at the address in
`blog.lock.json`. This site builds its own blog pages from that data.

- `scripts/fetch-blog.mjs` runs before every build. It downloads the data to
  `src/data/blog.json` and the images to `public/blog/` (neither is
  committed). If the data cannot be fetched, the build stops, so a site with
  its blog missing is never deployed.
- `scripts/redirects.mjs` runs after the build and writes `dist/_redirects`.
  Until November 2026 the blog was the whole domain, so the old addresses
  (`/<post>/`, `/tag/<tag>/`, `/rss.xml`, `/about/`) redirect to their new
  places.
- `.github/workflows/deploy.yml` deploys on every push to `master`, and every
  15 minutes checks whether the data has a new version; when it does, it
  records the version in `blog.lock.json` and deploys. A post therefore
  appears here within about 15 minutes of manuscris publishing it.

A post dated in the future is held back by manuscris until its date, so it
is not in the data before then.

## Working on it

```sh
npm install
npm run dev          # fetches the published posts, then a local server
npm run build        # -> dist/

# Build against a bundle built locally in manuscris
# (cd engine && SITE=mymentor-dev npm run build -> dist/mymentor-dev):
BLOG_CONTENT_URL=../manuscris/dist/mymentor-dev npm run build
```

Node 24 (`.nvmrc`).

## Deploying

The workflow needs two repository secrets: `CLOUDFLARE_API_TOKEN` (Workers
Scripts edit on the account; Workers Routes edit and Zone read on
`mymentor.dev`) and `CLOUDFLARE_ACCOUNT_ID`. By hand: `npx wrangler deploy`
after a build.
