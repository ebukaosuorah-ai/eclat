/**
 * GET /api/billing/prices — public, unauthenticated price-facts endpoint.
 * Vercel Node.js Function using the Web Handler signature, mirrors the
 * other api/billing/* routes' shape.
 *
 * This is the /subscribe picker's ONLY sanctioned price source (BILL-02):
 * it resolves the 4 product slugs through the server-side allowlist
 * (lib/products.js) and reads live Stripe price data via
 * stripe.prices.retrieve() for both the monthly and annual price of each
 * product (D-02 branch B, see lib/products.js). The response is reduced to
 * public display facts only — amount, currency, interval — and must NEVER
 * include a Stripe price ID or any other identifier that could let a
 * client bypass the allowlist enforced by api/billing/checkout.js.
 */
import { editorialResponse, isEditorialPath } from '../../lib/editorial-response.js'
import { sitemapResponse } from '../../lib/sitemap-response.js'
import { PRODUCTS } from '../../lib/products.js'
import {isFreeOnlineProduct} from '../../lib/free-archive-policy.mjs'

export default {
  async fetch(request) {
    // Share a public function to stay within Vercel’s deployment limit.
    const url = new URL(request.url)
    if (url.pathname === '/sitemap.xml' || url.searchParams.get('eclatResource') === 'sitemap') {
      return sitemapResponse(request)
    }

    if (isEditorialPath(url.pathname) || url.searchParams.get('eclatResource') === 'editorial') {
      return editorialResponse(request, url.searchParams.get('story') || url.pathname)
    }

    if (request.method !== 'GET') {
      return new Response('Not found', { status: 404 })
    }

    const { checkoutProductFor, stripeForProductId } = await import('../../lib/stripe.js')
    const products = {}
    for (const key of Object.keys(PRODUCTS)) {
      if(isFreeOnlineProduct(key))continue
      try {
        const product = checkoutProductFor(key)
        const stripe = stripeForProductId(product.productId)
        const [monthly, annual] = await Promise.all([
          stripe.prices.retrieve(product.prices.monthly),
          stripe.prices.retrieve(product.prices.annual),
        ])
        products[key] = {
          amount: monthly.unit_amount,
          currency: monthly.currency,
          interval: monthly.recurring?.interval === 'year' ? 'year' : 'month',
          intervals: {
            monthly: { amount: monthly.unit_amount, currency: monthly.currency },
            annual: { amount: annual.unit_amount, currency: annual.currency },
          },
        }
      } catch (err) {
        // WR-08: degrade per-product, never zero the whole catalog — a
        // single stale/archived price ID or transient Stripe blip omits
        // only the affected product, not the other three. Log server-side
        // only; never expose the underlying error detail to the client.
        console.error(`prices: failed to fetch prices for ${key}: ${err.message}`)
      }
    }
    return Response.json({ products })
  },
}
