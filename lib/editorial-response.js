import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { editorialStories, isPublished } from '../src/data/editorial.js'

const storiesByPath = new Map(editorialStories.map(story => [story.path, story]))
const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' }

export const isEditorialPath = path => storiesByPath.has(path)

export async function editorialResponse(request, path) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }

  const story = storiesByPath.get(path)
  if (!story || !isPublished(story)) {
    return new Response(null, { status: 404, headers })
  }

  const pages = JSON.parse(await readFile(join(process.cwd(), 'editorial-pages.local'), 'utf8'))
  const html = pages[path]
  if (!html) {
    return new Response(null, { status: 500, headers })
  }

  return new Response(request.method === 'HEAD' ? null : html, { headers })
}
