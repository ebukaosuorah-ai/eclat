import { Link } from 'react-router-dom'
import { featuredPainting as painting } from '../data/art-room.js'
import { editorialImage } from '../data/editorial.js'
import '../styles/art-room.css'

export default function ArtRoomTeaser({ story }) {
  const title = story?.title ?? painting.title
  const path = story?.path ?? '/art-room'
  const image = story ? editorialImage(story) : painting.image
  const alt = story?.alt ?? painting.alt
  const dimensions = story ? {} : { width: painting.width, height: painting.height }

  return (
    <section className="section art-room-teaser" aria-labelledby="art-room-heading">
      <Link className="art-room-teaser__image" to={path} aria-label={title}>
        <img src={image} alt={alt} {...dimensions} loading="lazy" />
      </Link>
      <div>
        <p className="eyebrow">The Art Room</p>
        <h2 className="h2" id="art-room-heading">{title}</h2>
        {!story && <p className="art-room__artist">{painting.artist} · {painting.year}</p>}
        <p className="lede">{story?.dek ?? painting.teaser}</p>
        <Link to={path} className="btn btn--sm editorial-neon" aria-label={`Read ${title}`}>Read the feature <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
