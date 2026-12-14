import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { books } from '../data/content.js'
import './BookFilms.css'

const slugs = ["african-folklores","under-the-baobab","we-come-from-kings","the-seven-year-promise","heir-to-the-obi","make-it-sell-it"]
const films = slugs.map(slug => books.find(book => book.slug === slug))
const featured = films.find(book => book.slug === 'the-seven-year-promise')
const name = book => book.slug === 'african-folklores' ? 'African Folklores as Told by My Grandmother' : book.title

function Order({book}) {
  return book.amazonUrl
    ? <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">Buy the book ↗</a>
    : <Link to="/books/under-the-baobab">Get the free book →</Link>
}

export function Watch({book,open}) {
  return slugs.includes(book.slug) ? <button className="film-watch" type="button" onClick={()=>open(book)} aria-label={'Watch trailer for '+name(book)}>▶  Watch trailer</button> : null
}

export function Spotlight({open}) {
  return <section className="book-film" aria-label="Beyond the Pages">
    <div>
      <p>Beyond the Pages</p>
      <h2>{name(featured)} <em>Seven years to learn a trade. One carton missing.</em></h2>
      <div className="film-actions"><Watch book={featured} open={open}/><Order book={featured}/></div>
    </div>
    <button type="button" onClick={()=>open(featured)} aria-label="Play The Seven-Year Promise trailer">
      <img loading="lazy" src="/assets/trailers/the-seven-year-promise-film.jpg" width="960" height="540" alt="Obinna looking back through the bus window on his way to Nnewi"/>
      <span>▶  1:19</span>
    </button>
  </section>
}

export function useBookFilms() {
  const ref = useRef(null)
  const [book,setBook] = useState(null)
  function open(item) {
    setBook(item)
    if (!ref.current.open) ref.current.showModal()
  }
  const player = <dialog ref={ref} className="film-player" aria-label="Beyond the Pages" onClose={()=>setBook(null)}
    onClick={e=>{if(e.target===ref.current) ref.current.close()}}>
    <div>
      <header>Beyond the Pages<button type="button" onClick={()=>ref.current.close()} aria-label="Close trailer">Close ×</button></header>
      {book && <>
        <video key={book.slug} controls autoPlay playsInline preload="none" aria-label={name(book)} src={'/assets/trailers/'+book.slug+(book.slug === featured.slug ? '-film' : '')+'.mp4'}>
          <track kind="captions" srcLang="en" label="English" src={book.slug === featured.slug ? '/assets/trailers/the-seven-year-promise-film.vtt' : book.slug === 'heir-to-the-obi' ? '/assets/trailers/heir-to-the-obi.vtt' : '/assets/trailers/outro.vtt'}/>
        </video>
        <h2 aria-live="polite">{name(book)}</h2>
        <div className="film-actions"><Order book={book}/>
          <button type="button" onClick={()=>open(films[(films.indexOf(book)+1)%films.length])}>Next trailer →</button>
        </div>
      </>}
    </div>
  </dialog>
  return { open, player }
}
