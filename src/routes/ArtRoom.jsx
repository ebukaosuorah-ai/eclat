import { Link } from 'react-router-dom'
import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import { featuredPainting as painting } from '../data/art-room.js'
import { editorialImage, publishedStories } from '../data/editorial.js'
import { useEditorialTime } from '../lib/EditorialClock.jsx'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import '../styles/art-room.css'

export default function ArtRoom() {
  useSeo({ ...staticSeo['/art-room'], path: '/art-room' })

  const [lead] = publishedStories(useEditorialTime(), 'art')
  const PaintingHeading = lead ? 'h2' : 'h1'
  const EssayHeading = lead ? 'h3' : 'h2'

  return (
    <main className="page art-room" id="main">
      {lead && (
        <header className="art-room-teaser art-room__lead">
          <div>
            <p className="eyebrow">The Art Room</p>
            <h1 className="display">{lead.title}</h1>
            <p className="lede">{lead.dek}</p>
            <Link className="btn" to={lead.path}>Read the feature →</Link>
          </div>
          <img src={editorialImage(lead)} alt={lead.alt} />
        </header>
      )}
      <header className="art-room__header">
        {!lead && <p className="eyebrow">The Art Room</p>}
        <PaintingHeading className="display">{painting.title}</PaintingHeading>
        <p className="art-room__artist">{painting.artist} · {painting.year}</p>
      </header>
      <figure className="art-room__painting">
        <img src={painting.image} alt={painting.alt} width={painting.width} height={painting.height} />
        <figcaption>
          {painting.medium} · <a href={painting.museum}>Philadelphia Museum of Art</a>
          {' · '}<a href={painting.imageSource}>Public domain image</a>
        </figcaption>
      </figure>
      <div className="art-room__essay">
        <section aria-labelledby="look-closer">
          <EssayHeading className="h2" id="look-closer">Look closer</EssayHeading>
          <p>Start with Mary’s hands. They’re gathered in her lap while the rest of her body seems to pause. Her feet are on the floor, and the bedding has slipped beside her. Then follow her gaze across the room. A narrow column of light occupies the space where you might expect to see a winged angel.</p>
          <p>Tanner gives us the instant before a reply. Look at the small clay vessel beside the light and the folds in Mary’s robe. Those ordinary things help make an extraordinary encounter feel as if it could happen in a room you know.</p>
        </section>
        <section aria-labelledby="meet-the-artist">
          <EssayHeading className="h2" id="meet-the-artist">Meet the artist</EssayHeading>
          <p>Henry Ossawa Tanner grew up in Philadelphia, the son of an African Methodist Episcopal minister. He studied with Thomas Eakins at the Pennsylvania Academy of the Fine Arts and moved to France in 1891. He painted this work after a trip to Egypt and Palestine, where he could study the buildings, people and light of places he knew from scripture.</p>
          <p><a href={painting.artistSource}>More about Tanner at the Smithsonian</a></p>
        </section>
        <section aria-labelledby="in-context">
          <EssayHeading className="h2" id="in-context">In context</EssayHeading>
          <p>The Annunciation depicts the moment Gabriel tells Mary she will bear Jesus. Tanner showed the painting at the Paris Salon in 1898. The Philadelphia Museum of Art acquired it the following year, making it the first of his paintings to enter an American museum.</p>
          <p><a href={painting.museum}>Read the museum’s collection record</a></p>
        </section>
      </div>
      <SeriesStories series="art" excludePath={lead?.path} />
    </main>
  )
}
