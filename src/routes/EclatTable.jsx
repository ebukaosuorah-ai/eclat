import { Link } from 'react-router-dom'
import { articles } from '../data/content.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import '../styles/eclat-table.css'

export default function EclatTable() {
  useSeo({ ...staticSeo['/the-table'], path: '/the-table' })
  const chef = articles.find(a => a.slug === 'cracked-open-chef-efi')
  return (
    <main id="main" className="page table-page">
      <header className="table-mast">
        <p className="table-kicker">ÉCLAT · Gastronomy</p>
        <h1>The ÉCLAT Table</h1>
        <p className="table-motto">An extraordinary taste of the world.</p>
        <p className="lede">Food is more than nourishment. It carries memory, expresses identity and creates moments of connection. Join us as we explore the artistry, people and places behind the pleasure of dining.</p>
      </header>
      <nav className="table-nav" aria-label="Culinary features">
        <a href="#chef">Behind the Apron</a><a href="#dish">Signature Dish</a><a href="#destination">Destination Dining</a><a href="#culture">Flavours &amp; Culture</a>
      </nav>
      <section className="table-feature" id="chef">
        <Link to="/editions/2" className="table-photo">
          <img src={chef.img} alt={chef.alt} loading="lazy" />
        </Link>
        <div>
          <p className="table-kicker">Behind the Apron · From Issue 2</p>
          <h2>Cracked Open: Chef Efi</h2>
          <p>{chef.dek}</p>
          <p>Our inaugural spotlight returns to ÉCLAT’s own archive: a chef whose approach invites us to pay attention to technique, timing and individual taste.</p>
          <Link to="/editions/2" className="editorial-neon">Click to explore <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <div className="table-stories">
        <article id="dish">
          <p className="table-kicker">Signature Dish</p>
          <h2>Ginger, scallion &amp; lobster</h2>
          <p>In Chef Efi’s Cantonese-style lobster, ginger and scallion offer a way to think about fragrance, balance and the natural sweetness of seafood. Consider how the timing of each ingredient changes the finished dish. Our archive feature explores the chef’s approach to technique and trusting your palate.</p>
          <Link to="/editions/2" className="table-read">Discover the Issue 2 feature →</Link>
        </article>
        <article id="destination">
          <p className="table-kicker">Destination Dining</p>
          <h2>A long lunch in Lagos</h2>
          <p>Give a meal the time it deserves. Our Lagos weekend guide pairs Nigerian art with an unhurried lunch at Terra Kulture on Victoria Island, where jollof rice offers a starting point for exploring the city’s culinary identity.</p>
          <Link to="/48-hours-in/lagos" className="table-photo">
            <img src="/assets/images/travel/lagos-victoria-island.jpg" alt="Victoria Island waterfront in Lagos" loading="lazy" />
          </Link>
          <small>Victoria Island · <a href="https://commons.wikimedia.org/wiki/File:Lagos_Victoria_Island.jpg">Autchman</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · grayscale display</small>
          <Link to="/48-hours-in/lagos" className="table-read">Explore our Lagos guide →</Link>
        </article>
        <article id="culture">
          <p className="table-kicker">Flavours &amp; Culture</p>
          <h2>Where taste meets memory</h2>
          <p>A family recipe can be a record of migration, celebration and care. Start with a dish you grew up eating: who prepared it, what made their version distinctive, and what do you remember about the table? These are the questions that guide our exploration of culinary heritage.</p>
          <p>At The ÉCLAT Table, we will make room for both traditional cooking and contemporary interpretations, without treating either as the only authentic expression of a culture.</p>
        </article>
      </div>
      <footer className="table-mast table-end">
        <p className="table-motto">Every extraordinary meal begins with a story.</p>
        <Link to="/" className="table-read">Return to ÉCLAT →</Link>
      </footer>
    </main>
  )
}
