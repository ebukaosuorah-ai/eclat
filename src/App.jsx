import Journal from './routes/Journal.jsx'
import { Saved } from './components/Reading.jsx'
import { journal } from './data/journal.js'
import { features } from './data/discovery.js'
import { Explore, Feature, ReadNext } from './components/Discovery.jsx'
import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Lightbox from './components/Lightbox.jsx'
import Home from './routes/Home.jsx'
import EditorialStory from './routes/EditorialStory.jsx'
import { useEditorialTime } from './lib/EditorialClock.jsx'
import { editorialStories, isPublished } from './data/editorial.js'
import Archive from './routes/Archive.jsx'
import Edition from './routes/Edition.jsx'
import Books from './routes/Books.jsx'
import ArtRoom from './routes/ArtRoom.jsx'
import EclatEdit from './routes/EclatEdit.jsx'
import LagosWeekend from './routes/LagosWeekend.jsx'
import EclatTable from './routes/EclatTable.jsx'
import CulturalIcons from './routes/CulturalIcons.jsx'
import Baobab from './routes/Baobab.jsx'
import Writings from './routes/Writings.jsx'
import Writing from './routes/Writing.jsx'
import Videos from './routes/Videos.jsx'
import Subscribe from './routes/Subscribe.jsx'
import SubscribeSuccess from './routes/SubscribeSuccess.jsx'
import Account from './routes/Account.jsx'
import NotFound from './routes/NotFound.jsx'
import './styles/eclat.css'
import './styles/official-brand.css'

/** Reset scroll on route change, but not when only the query string moves. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if ((pathname === '/books' || pathname === '/the-edit' || pathname.startsWith('/editions/')) && hash) {
      const story = document.getElementById(hash.slice(1))
      if (story) return story.scrollIntoView()
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const editorialTime = useEditorialTime()
  const [authError, setAuthError] = useState(false)
  const { pathname } = useLocation()

  // Reads the `?auth_error=1` param the OAuth callback appends on a
  // failed/denied/cancelled sign-in (D-15). Lives at the shell level (not
  // inside a route) since `return_to` can land the visitor on any page.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('auth_error') === '1') {
      setAuthError(true)
      // Strip the param immediately so a refresh doesn't re-show the notice
      // — this is the notice's only dismissal mechanism (no close button).
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollToTop />
      <Header />

      {authError && (
        <div
          className="demo-notice"
          role="note"
          style={{ margin: '24px auto 32px', maxWidth: 'var(--shell)', padding: '0 var(--gut)' }}
        >
          <span className="demo-notice__tag">Error</span>
          <p className="demo-notice__text">
            Sign-in failed —{' '}
            <a href={`/api/auth/google?return_to=${encodeURIComponent(pathname)}`}>try again</a>.
            Signing in adds you to our email list.
          </p>
        </div>
      )}

      <Routes>
        <Route path="/saved" element={<Saved/>}/>
        {journal.map(s=><Route key={s.path} path={s.path} element={<Journal key={s.path} item={s}/>}/>)}
        <Route path="/explore" element={<Explore />} />
        <Route path="/search" element={<Explore search />} />
        {features.map(story=><Route key={story.path} path={story.path} element={<Feature story={story} />} />)}
        <Route path="/" element={<Home />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/editions/:no" element={<Edition />} />
        <Route path="/books" element={<Books />} />
        <Route path="/art-room" element={<ArtRoom />} />
        <Route path="/the-edit" element={<EclatEdit />} />
        <Route path="/the-table" element={<EclatTable />} />
        <Route path="/48-hours-in/lagos" element={<LagosWeekend />} />
        <Route path="/cultural-icons" element={<CulturalIcons />} />
        <Route path="/books/under-the-baobab" element={<Baobab />} />
        <Route path="/writings" element={<Writings />} />
        <Route path="/writings/:slug" element={<Writing />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/subscribe" element={<Subscribe />} />
        <Route path="/subscribe/success" element={<SubscribeSuccess />} />
        <Route path="/account" element={<Account />} />
        {editorialStories.map(story => (
          <Route key={story.path} path={story.path} element={isPublished(story, editorialTime) ? <EditorialStory story={story} /> : <NotFound />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ReadNext />
      <Footer />
      <Lightbox />
      <Analytics />
    </>
  )
}
