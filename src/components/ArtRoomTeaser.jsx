import { Link } from 'react-router-dom'
import { featuredPainting as painting } from '../data/art-room.js'
import '../styles/art-room.css'

export default function ArtRoomTeaser() {
  return (
    <section className="section art-room-teaser" aria-labelledby="art-room-heading">
      <Link className="art-room-teaser__image" to="/art-room" aria-label="Explore The Annunciation in The Art Room">
        <img src={painting.image} alt={painting.alt} width={painting.width} height={painting.height} loading="lazy" />
      </Link>
      <div>
        <p className="eyebrow">The Art Room</p>
        <h2 className="h2" id="art-room-heading">{painting.title}</h2>
        <p className="art-room__artist">{painting.artist} · {painting.year}</p>
        <p className="lede">{painting.teaser}</p>
        <Link to="/art-room" className="btn btn--sm editorial-neon" aria-label="Click to explore The Annunciation">Click to explore <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
