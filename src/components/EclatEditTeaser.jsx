import { featureById } from '../data/discovery.js'
import { Link } from 'react-router-dom'
import '../styles/the-edit.css'

const approvedImage = '/assets/images/lifestyle/approved-edit-20261214.png'
// Crop coordinates use the approved concept artwork's 1648 × 928 reference grid.
function ApprovedPhoto({ crop, alt, fallback }) {
  const [x,y,w,h] = crop
  return <span style={{display:'block',position:'relative',overflow:'hidden',aspectRatio:w+'/'+h,backgroundImage:'url("'+fallback+'")',backgroundSize:'cover',backgroundPosition:'center'}}>
    <img src={approvedImage} alt={alt} loading="lazy" onError={e=>{e.currentTarget.style.opacity='0'}} style={{position:'absolute',width:(1648/w*100)+'%',height:(928/h*100)+'%',maxWidth:'none',left:(-x/w*100)+'%',top:(-y/h*100)+'%',aspectRatio:'auto',objectFit:'fill',transformOrigin:((x+w/2)/1648*100)+'% '+((y+h/2)/928*100)+'%'}}/>
  </span>
}
export default function EclatEditTeaser() {
  const couture=featureById('couture')
  const windows = [
    [couture.path,'Couture Stories','Designers. Ateliers. The creative process.',[45,631,383,188],couture.image],
    [featureById('time').path,'The Art of Time','Heritage, innovation, lasting value.',[437,631,381,188],featureById('time').image],
    ['/the-table','Culinary Experiences','Flavors from extraordinary places.',[829,631,380,188],featureById('coffee').image],
    [featureById('motor').path,'Cars & Culture','Design, performance, lifestyle.',[1219,631,383,188],featureById('motor').image]
  ]
  return <section className="section edit-lifestyle refined-edit" aria-labelledby="edit-heading">
    <div className="refined-edit__hero">
      <Link to={couture.path} className="refined-edit__lead">
        <ApprovedPhoto crop={[0,94,968,530]} alt="Original ÉCLAT concept: woman wearing a sculptural gold couture gown" fallback={couture.image}/>
        <small>Original ÉCLAT couture concept · AI-generated imagery</small>
      </Link>
      <div className="refined-edit__intro">
        <p className="edit-kicker">The ÉCLAT Edit</p>
        <h2 className="h2" id="edit-heading">The Art of Couture</h2>
        <p className="edit-motto">Craftsmanship. Culture. Creativity.</p>
        <p className="lede">A global look at exceptional design, visionary creators and the stories behind today’s couture.</p>
        <Link to="/the-edit" className="editorial-neon" aria-label="Click to explore The ÉCLAT Edit">Click to explore <span aria-hidden="true">→</span></Link>
      </div>
    </div>
    <nav aria-label="The ÉCLAT Edit stories" className="refined-edit__stories">
      {windows.map(([path,title,note,crop,fallback])=><Link key={path} to={path}>
        <span className="refined-edit__photo"><ApprovedPhoto crop={crop} alt="" fallback={fallback}/></span>
        <span className="refined-edit__title">{title}</span><em>{note}</em>
      </Link>)}
    </nav>
    <small style={{display:'block',marginTop:'14px',fontSize:'.68rem',color:'#65594a'}}>Editorial concept imagery · AI-generated illustrations, not product photographs.</small>
  </section>
}
