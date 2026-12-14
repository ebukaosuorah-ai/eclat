/**
 * Build step 3 — prerender every route to static HTML.
 *
 * `vite build` gives us a client bundle and a template; `vite build --ssr` gives us
 * a render() function. This script pairs them: for each known route it renders the
 * app to a string, bakes the route's <head> in, and writes dist/<route>/index.html.
 *
 * The result is a static site where every URL serves complete, indexable markup on
 * first byte, then hydrates into the SPA.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sitemap } from './src/data/sitemap.js'

const here = dirname(fileURLToPath(import.meta.url))
const dist = resolve(here, 'dist')
const vercelRouting = process.env.ECLAT_VERCEL_ROUTING === '1'

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function headFor({ path, meta }, site) {
  const url = `${site.url}${path === '/404' ? '/404' : path}`
  const image = meta.og ? `${site.url}${meta.og}` : null
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    meta.description && `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${esc(meta.robots || 'index,follow')}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:type" content="${esc(meta.type || 'website')}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    meta.description && `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    image && `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    meta.description && `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    image && `<meta name="twitter:image" content="${esc(image)}" />`,
    meta.jsonLd &&
      `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean)

  return tags.join('\n    ')
}


const main = async () => {
  const template = await readFile(join(dist, 'index.html'), 'utf8')

  const { render } = await import(pathToFileURL(join(dist, 'server', 'entry-server.js')).href)
  const { allRoutes } = await import(pathToFileURL(join(here, 'src/data/seo.js')).href)
  const { SITE } = await import(pathToFileURL(join(here, 'src/data/seo-site.js')).href)

  const routes = allRoutes()
  const editorialTime = Date.now()
  const scheduledPages = {}
  let written = 0

  for (const route of routes) {
    const renderTime = route.publishAt ? Math.max(editorialTime, Date.parse(route.publishAt)) : editorialTime
    const appHtml = render(route.path === '/404' ? '/__not_found__' : route.path, renderTime)

    const html = template
      .replace('<!--app-head-->', headFor(route, SITE))
      .replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="true" data-editorial-time="${renderTime}">${appHtml}</div>`)

    if (vercelRouting && route.publishAt) {
      scheduledPages[route.path] = html
      written++
      continue
    }

    // '/' -> dist/index.html, '/404' -> dist/404.html, '/x' -> dist/x/index.html
    const out =
      route.path === '/'
        ? join(dist, 'index.html')
        : route.path === '/404'
          ? join(dist, '404.html')
          : join(dist, route.path, 'index.html')

    await mkdir(dirname(out), { recursive: true })
    await writeFile(out, html, 'utf8')
    written++
  }

  if (vercelRouting) {
    await writeFile(join(here, 'editorial-pages.local'), JSON.stringify(scheduledPages), 'utf8')
  } else {
    await writeFile(join(dist, 'sitemap.xml'), sitemap(routes, SITE, editorialTime), 'utf8')
    console.log('prerender: sitemap.xml written')
  }

  // The SSR bundle is a build input, not something to deploy. Removing it leaves
  // dist/ as exactly the set of files that should go to the host.
  await rm(join(dist, 'server'), { recursive: true, force: true })

  console.log(`prerender: ${written} routes -> dist/`)
  console.log('prerender: removed dist/server (build artifact)')
}

main().catch((err) => {
  console.error('prerender failed:', err)
  process.exit(1)
})

if(process.env.VERCEL_ENV==='preview'){
const r=await fetch('https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg/960px-Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg',{headers:{'User-Agent':'ECLAT Magazine (hello@eclat.lifestyle)'}})
if(r.ok)await writeFile(join(dist,'ny-photo.txt'),Buffer.from(await r.arrayBuffer()).toString('base64'))
}
