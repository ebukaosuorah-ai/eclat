import { Link } from 'react-router-dom'
import '../styles/eclat-table.css'

export default function EclatTableTeaser() {
  return (
    <section className="section table-teaser" aria-labelledby="table-heading">
      <Link to="/the-table" className="table-photo" aria-label="Discover The ÉCLAT Table">
        <img src="/assets/images/features/cracked-open-chef-efi.jpg" alt="Chef Efi holding two lobsters in his kitchen" loading="lazy" />
      </Link>
      <div className="table-teaser__copy">
        <p className="table-kicker">ÉCLAT · Gastronomy</p>
        <h2 id="table-heading">The ÉCLAT Table</h2>
        <p className="table-motto">Beyond the plate.</p>
        <p>Discover remarkable chefs, the stories behind memorable dishes and dining experiences that bring cultures together.</p>
        <Link to="/the-table" className="editorial-neon" aria-label="Click to explore The ÉCLAT Table">Click to explore <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
