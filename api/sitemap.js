import { allRoutes } from '../src/data/seo.js'
import { SITE } from '../src/data/seo-site.js'
import { sitemap } from '../src/data/sitemap.js'

const routes = allRoutes()

export default {
  fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }

    return new Response(request.method === 'HEAD' ? null : sitemap(routes, SITE), {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  },
}
