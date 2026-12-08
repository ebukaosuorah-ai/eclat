export function sitemap(routes, site, editorialTime = Date.now()) {
  const indexable = routes.filter(
    ({ path, meta, publishAt }) =>
      !String(meta.robots || '').includes('noindex') && path !== '/404' &&
      (!publishAt || Date.parse(publishAt) <= editorialTime),
  )
  const body = indexable
    .map(({ path }) => {
      const priority = path === '/' ? '1.0' : path.startsWith('/editions/') ? '0.7' : '0.8'
      return `  <url>\n    <loc>${site.url}${path}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}
