import {FREE_BACK_ISSUES_ACTIVE,isFreeBackIssue,freeArchiveHref,freeIssueHref,isFreeOnlineProduct} from '../../lib/free-archive-policy.mjs'
import { Link } from 'react-router-dom'
import { rooms } from '../data/journal.js'
export default function Footer(){
  return <footer className="footer">
    <div className="press-footer">
      <div><Link to="/" className="footer__mark" aria-label="ÉCLAT — home"><img className="eclat-brand-image" src="/assets/images/brand/eclat-official-wordmark-20261227-v2.webp" alt="ÉCLAT" width="888" height="274" loading="lazy" /></Link><p>Published by ÉCLAT Lifestyle LLC<br/>Minnesota, USA · © 2026</p></div>
      <nav aria-label="Magazine"><h2>Magazine</h2><Link to="/">Home</Link>
        <Link to="/editors-letter">Editor’s Letter</Link><Link to="/archive">Archive</Link>
        <Link to="/books">Books</Link><Link to="/writings">Writings</Link><Link to="/videos">Videos</Link>
        {FREE_BACK_ISSUES_ACTIVE&&<a href={freeArchiveHref}>Read free</a>}<Link to="/subscribe">{FREE_BACK_ISSUES_ACTIVE?'Print & books':'Subscribe'}</Link><Link to="/account">Account</Link>
      </nav>
      <nav aria-label="Departments"><h2>Departments</h2>
        <Link to="/passport">The ÉCLAT Passport</Link><Link to="/list">The ÉCLAT List</Link>
        <Link to="/interviews">The ÉCLAT Interview</Link>
        {rooms.map(r=><Link key={r.path} to={r.path}>{r.title}</Link>)}
        <Link to="/the-table">The ÉCLAT Table</Link><Link to="/art-room">The Art Room</Link>
      </nav>
      <nav aria-label="Reader services"><h2>Connect</h2>
        <Link to="/saved">Saved for later</Link><Link to="/search">Search</Link>
        <a href="mailto:hello@eclat.lifestyle?subject=Editorial%20pitch">Pitch a story ↗</a>
        <a href="mailto:hello@eclat.lifestyle?subject=Advertising%20inquiry">Advertise with us ↗</a>
        <a href="mailto:hello@eclat.lifestyle">hello@eclat.lifestyle</a>
      </nav>
    </div>
  </footer>
}
