import { Link } from 'react-router-dom'
import { currentEdit } from '../data/the-edit.js'
import '../styles/the-edit.css'

export default function EclatEditTeaser() {
  return (
    <section className="section eclat-edit-teaser" aria-labelledby="edit-heading">
      <Link to="/the-edit" className="eclat-edit__cover" aria-label="Read The ÉCLAT Edit">
        <img src={currentEdit.image} alt={currentEdit.alt} loading="lazy" />
      </Link>
      <div>
        <h2 className="h2" id="edit-heading">The ÉCLAT Edit</h2>
        <p className="lede">{currentEdit.description}</p>
        <Link to="/the-edit" className="btn btn--sm">Read the edit →</Link>
      </div>
    </section>
  )
}
