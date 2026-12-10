import { Link } from 'react-router-dom'
import '../styles/the-edit.css'
export default function EclatEditTeaser() {
  return <section className="section eclat-edit-teaser edit-lifestyle" aria-labelledby="edit-heading">
    <Link to="/the-edit" className="edit-photo" aria-label="Explore The ÉCLAT Edit"><img src="/assets/images/lifestyle/edit-collection.svg" alt="Editorial illustrations of a watch, couture gown, coffee and automobile" loading="lazy" /></Link>
    <div><p className="edit-kicker">ÉCLAT · Lifestyle</p><h2 className="h2" id="edit-heading">The ÉCLAT Edit</h2><p className="edit-motto">The Art of Living Well.</p><p className="lede">Exceptional finds for the discerning and the curious. Discover the craftsmanship, culture and stories behind remarkable things.</p><Link to="/the-edit" className="editorial-neon" aria-label="Click to explore The ÉCLAT Edit">Click to explore <span aria-hidden="true">→</span></Link></div>
  </section>
}
