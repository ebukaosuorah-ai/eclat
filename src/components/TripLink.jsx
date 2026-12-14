export default function TripLink(){
  return <div className="trip-planner">
    <a className="trip-action" href="/travel-search">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(35 12 12)"/></svg>
      <span>
        <strong style={{display:'block',fontSize:'1.25rem'}}>Flights &amp; Hotels</strong>
        <span style={{display:'block',fontSize:'0.875rem',fontWeight:500}}>Search with Expedia</span>
      </span>
      <span aria-hidden="true">→</span>
    </a>
    <a className="trip-alternate" href="https://www.justrippin.net/" target="_blank" rel="noopener noreferrer">Visit Justrippin ↗</a>
  </div>
}
