import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { books } from '../data/content.js'
import './BookFilms.css'

const slugs = ["african-folklores","under-the-baobab","we-come-from-kings","the-seven-year-promise","make-it-sell-it"]
const films = slugs.map(slug => books.find(book => book.slug === slug))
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
      <h2>African Folklores <em>as Told by My Grandmother</em></h2>
      <div className="film-actions"><Watch book={films[0]} open={open}/><Order book={films[0]}/></div>
    </div>
    <button type="button" onClick={()=>open(films[0])} aria-label="Play African Folklores trailer">
      <img loading="lazy" src="/assets/trailers/grandmother.jpg" width="960" height="540" alt="Grandmother telling stories to the children at dusk"/>
      <span>▶  0:24</span>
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
        <video key={book.slug} controls autoPlay playsInline preload="none" aria-label={name(book)} src={'/assets/trailers/'+book.slug+'.mp4'}>
          <track kind="captions" srcLang="en" label="English" src="/assets/trailers/outro.vtt"/>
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
