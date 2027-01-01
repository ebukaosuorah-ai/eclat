import { Link } from 'react-router-dom'
import {
  editorialDigests, editorialImage, isPublished, publishedStories, seriesNames,
} from '../data/editorial.js'
import { useEditorialTime } from '../lib/EditorialClock.jsx'
import '../styles/monthly-editorial.css'

export function SeriesStories({ series, excludePath }) {
  const time = useEditorialTime()
  const stories = publishedStories(time, series).filter(story => story.path !== excludePath)
  if (!stories.length) return null

  return (
    <section className="monthly-editorial__series" aria-label={seriesNames[series]}>
      <h2 className="h2">{seriesNames[series]} features</h2>
      <ul>
        {stories.map(story => (
          <li key={story.path}>
            <Link className="link-quiet" to={story.path}>{story.title} →</Link>
            <p>{story.dek}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function MonthlyEditorial({ excludePath }) {
  const time = useEditorialTime()
  const stories = publishedStories(time)
  const [digest] = editorialDigests
    .filter(item => isPublished(item, time))
    .sort((first, second) => Date.parse(second.publishAt) - Date.parse(first.publishAt))
  const featured = Object.keys(seriesNames)
    .map(series => stories.find(story => story.series === series))
    .filter(story => story && story.path !== excludePath)

  if (!featured.length && !digest) return null

  return (
    <section className="section monthly-editorial" aria-labelledby="monthly-editorial-heading">
      <h2 className="h2" id="monthly-editorial-heading">New from ÉCLAT</h2>
      <div className="monthly-editorial__grid">
        {featured.map(story => (
          <article key={story.path}>
            <Link to={story.path}>
              <img src={editorialImage(story)} alt="" loading="lazy" />
              <p className="eyebrow">{seriesNames[story.series]}</p>
              <h3>{story.title}</h3>
            </Link>
            <p>{story.dek}</p>
          </article>
        ))}
      </div>
      {digest && (
        <section className="monthly-editorial__digest" aria-labelledby="monthly-digest-heading">
          <p className="eyebrow">{digest.edition}</p>
          <h2 className="h2" id="monthly-digest-heading">{digest.title}</h2>
          <ul>
            {digest.stories.map(path => stories.find(story => story.path === path)).filter(Boolean).map(story => (
              <li key={story.path}><Link className="link-quiet" to={story.path}>{story.title} →</Link></li>
            ))}
          </ul>
          <p className="eyebrow">From the ÉCLAT Archive</p>
          <p><a className="link-quiet" href={digest.archive.path}>{digest.archive.title} →</a></p>
          <p>{digest.archive.dek}</p>
        </section>
      )}
    </section>
  )
}
