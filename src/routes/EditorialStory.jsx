import { minutes } from '../data/discovery.js'
import { Link } from 'react-router-dom'
import { editorialImage, seriesNames } from '../data/editorial.js'
import { editorialSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import SignupForm from '../components/SignupForm.jsx'
import '../styles/monthly-editorial.css'

const seriesHome = {
  art: '/art-room',
  travel: '/48-hours-in/lagos',
  influence: '/cultural-icons',
  bikes: '/the-edit',
}
const displayDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'America/Chicago' })

export default function EditorialStory({ story }) {
  useSeo({ ...editorialSeo(story), path: story.path })

  return (
    <main className="page editorial-story" id="main">
      <header>
        <p className="eyebrow">{seriesNames[story.series]}</p>
        <h1 className="display">{story.title}</h1>
        <p className="lede">{story.dek}</p>
        <time dateTime={story.publishAt}>{displayDate.format(new Date(story.publishAt))}</time> · {minutes(story.sections.flat(2).join(' '))} min read
      </header>
      <figure>
        <img src={editorialImage(story)} alt={story.alt} />
        <figcaption>Original ÉCLAT editorial illustration</figcaption>
      </figure>
      <div className="editorial-story__body">
        {story.sections.map(([heading, paragraphs]) => (
          <section key={heading}>
            <h2 className="h2">{heading}</h2>
            {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <section>
          <h2 className="h2">Explore further</h2>
          <ul>
            {story.links.map(([label, url]) => <li key={url}><a className="link-quiet" href={url}>{label} →</a></li>)}
          </ul>
        </section>
        <Link className="btn btn--sm" to={seriesHome[story.series]}>
          {story.series === 'travel' ? 'Read 48 Hours in Lagos' : `More from ${seriesNames[story.series]}`} →
        </Link>
      </div>
      <SignupForm />
    </main>
  )
}
