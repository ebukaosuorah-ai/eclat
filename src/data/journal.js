import { articles, editions, SITE } from './content.js'
import { photographs } from './photographs.js'
export const cities = [
  {
    "city": "Lagos",
    "country": "Nigeria",
    "region": "Africa",
    "body": "Spend Saturday with contemporary Nigerian art at Nike Art Gallery in Lekki. Pick a painting before lunch and see whether you would take the same one home at the end of the day.",
    "url": "https://nikeartfoundation.com/",
    "label": "Nike Art Gallery",
    "photo": 23,
    "path": "/48-hours-in/lagos"
  },
  {
    "city": "Cape Town",
    "country": "South Africa",
    "region": "Africa",
    "body": "Follow a grain silo from the harbour to its second life as an art museum. The next morning, trade its concrete curves for the tree canopy at Kirstenbosch.",
    "url": "https://zeitzmocaa.museum/plan-your-visit/",
    "label": "Zeitz MOCAA",
    "photo": 0,
    "path": "/travel/cape-town"
  },
  {
    "city": "Marrakech",
    "country": "Morocco",
    "region": "Africa",
    "body": "Let a colour set the itinerary. Begin with the blue walls of Jardin Majorelle and watch the way a palm frond breaks the colour into light and shade. Reserve a timed visit before setting out.",
    "url": "https://www.jardinmajorelle.com/en/",
    "label": "Jardin Majorelle",
    "photo": 20,
    "path": "/passport/marrakech"
  },
  {
    "city": "Paris",
    "country": "France",
    "region": "Europe",
    "body": "Begin on the Left Bank at the Musée d’Orsay. Choose a single painting of Paris, then head down to the Seine and look for the same quality of light on the water.",
    "url": "https://www.musee-orsay.fr/en/visit",
    "label": "Musée d’Orsay",
    "photo": 2,
    "path": "/passport/paris"
  },
  {
    "city": "London",
    "country": "United Kingdom",
    "region": "Europe",
    "body": "Follow the V&A’s contemporary fashion trail in South Kensington. A stage costume and a pair of trainers offer two very different answers to the same question. How do you dress a body in motion?",
    "url": "https://www.vam.ac.uk/articles/va-trail-fashion",
    "label": "V&A fashion trail",
    "photo": 3,
    "path": "/passport/london"
  },
  {
    "city": "Dubai",
    "country": "United Arab Emirates",
    "region": "Asia",
    "body": "Start in the lanes of Al Fahidi, where wind towers rise above the roofs. Walk towards Dubai Creek and watch the abras cross before boarding one for the view back to the bank.",
    "url": "https://www.visitdubai.com/en/explore-dubai/dubai-neighbourhoods/bur-dubai",
    "label": "Bur Dubai guide",
    "photo": 4,
    "path": "/passport/dubai"
  },
  {
    "city": "Minneapolis",
    "country": "United States",
    "region": "North America",
    "body": "Read the city from the Mississippi. Mill City Museum sits inside the ruins of a flour mill. After the exhibits, look back from the riverfront to see how closely the mills followed the falls.",
    "url": "https://www.mnhs.org/millcity",
    "label": "Mill City Museum",
    "photo": 5,
    "path": "/passport/minneapolis"
  },
  {
    "city": "Accra",
    "country": "Ghana",
    "region": "Africa",
    "body": "Give the Kwame Nkrumah Memorial Park a quiet morning. Begin with the museum and the story of independence, then walk out to the mausoleum and consider the scale of the monument.",
    "url": "https://visitghana.com/kwame-nkrumah-memorial-park-2/",
    "label": "Kwame Nkrumah Memorial Park",
    "photo": 21,
    "path": "/passport/accra"
  },
  {
    "city": "Kigali",
    "country": "Rwanda",
    "region": "Africa",
    "body": "Spend an afternoon at the Rwanda Art Museum. The setting, a former presidential residence, makes a striking frame for the contemporary work on display.",
    "url": "https://visitrwanda.com/interests/rwanda-art-museum/",
    "label": "Rwanda Art Museum",
    "photo": 7,
    "path": "/passport/kigali"
  },
  {
    "city": "Nairobi",
    "country": "Kenya",
    "region": "Africa",
    "body": "At Nairobi National Museum, make time for the natural history collections and the galleries devoted to Kenyan culture. Finish with a walk through the grounds.",
    "url": "https://museums.or.ke/nairobi-national-museum/",
    "label": "Nairobi National Museum",
    "photo": 8,
    "path": "/passport/nairobi"
  },
  {
    "city":"New York",
    "aliases":["New York City","NYC","New York NY","New York USA","Manhattan","Brooklyn"],
    "country":"United States","region":"North America","photo":24,"path":"/passport/new-york",
    "body":"For a first evening in New York, start on the Brooklyn side of the East River. Give yourself two hours before sunset to walk from Jane’s Carousel to Pier 1, with the Manhattan skyline in view.",
    "label":"Brooklyn Bridge Park","url":"https://brooklynbridgepark.org/places-to-see/granite-prospect/",
    "entries":[
      {"title":"Start in DUMBO","linkLabel":"Visit Jane’s Carousel","body":"Take a turn on Jane’s Carousel or watch its painted horses through the glass. Look up from the waterfront for a view framed by the two bridges. This is a good first stop for families and anyone travelling with a camera.","url":"https://brooklynbridgepark.org/places-to-see/janes-carousel/"},
      {"title":"Stay for the lights","body":"Follow the waterfront towards Pier 1. Find a seat on the steps at Granite Prospect and watch the windows in Lower Manhattan begin to glow. Bring a layer for the breeze off the water."},
      {"title":"Make an evening of it","linkLabel":"Check NYC Ferry schedules","body":"For a relaxed dinner, head back into DUMBO for a slice of New York pizza. If the skyline is what brought you here, check the ferry schedule and finish the evening on the water.","url":"https://www.ferry.nyc/"}
    ]
  }
]
export const lists = [
  {
    "title": "Ten extraordinary stays in Africa",
    "topic": "Travel",
    "path": "/list/african-hotels",
    "photo": 12,
    "intro": "A room with a view is easy to promise. These ten hotels and lodges earned a place here because a garden, a stretch of water or a piece of architecture changes how we would spend the day.",
    "entries": [
      {
        "title": "The Silo Hotel · Cape Town",
        "body": "Ask for a table near the pillowed windows. Each pane turns a different part of Table Bay into a picture.",
        "url": "https://www.theroyalportfolio.com/the-silo-hotel/experiences/dining/"
      },
      {
        "title": "La Mamounia · Marrakech",
        "body": "Leave an hour between breakfast and the city. The gardens and fountains are reason enough to linger.",
        "url": "https://mamounia.com/en"
      },
      {
        "title": "Giraffe Manor · Nairobi",
        "body": "The resident giraffes draw visitors to the manor. Read the property’s animal welfare guidance before planning an encounter.",
        "url": "https://www.thesafaricollection.com/properties/giraffe-manor/"
      },
      {
        "title": "The Victoria Falls Hotel · Zimbabwe",
        "body": "Book afternoon tea on Stanley’s Terrace for a view of the bridge across the gorge. Allow time to sit after the tea has cooled.",
        "url": "https://www.victoriafallshotel.com/stanleys-terrace"
      },
      {
        "title": "Marriott Mena House · Giza",
        "body": "Choose a meal with a view of the pyramids. Seeing them beyond a garden gives the familiar outline an unexpected foreground.",
        "url": "https://www.marriott.com/en-us/hotels/caimn-marriott-mena-house-cairo/dining/"
      },
      {
        "title": "Park Hyatt Zanzibar · Stone Town",
        "body": "Spend the morning exploring the lanes of Stone Town, then return to the seafront as the light changes.",
        "url": "https://www.hyatt.com/park-hyatt/en-US/znzph-park-hyatt-zanzibar"
      },
      {
        "title": "Four Seasons Hotel The Westcliff · Johannesburg",
        "body": "The appeal of this hillside hotel is the view across the city’s canopy. Save a little daylight for your arrival.",
        "url": "https://www.fourseasons.com/johannesburg/"
      },
      {
        "title": "Singita Kwitonda Lodge · Rwanda",
        "body": "For a journey centred on Volcanoes National Park, give the landscape a day of its own between excursions.",
        "url": "https://singita.com/rates/singita-kwitonda-lodge/"
      },
      {
        "title": "Eagle Island Lodge · Botswana",
        "body": "In the Okavango Delta, ask how the season’s water levels will shape the activities available during your stay.",
        "url": "https://www.belmond.com/en/lodges/africa/botswana/eagle-island-lodge-okavango-delta"
      },
      {
        "title": "One&Only Le Saint Géran · Mauritius",
        "body": "A peninsula gives you a choice of shorelines. Walk both before choosing where to spend the afternoon.",
        "url": "https://www.oneandonlyresorts.com/le-saint-geran"
      }
    ]
  },
  {
    "title": "Seven African fashion labels to know",
    "topic": "Style",
    "path": "/list/african-fashion",
    "photo": 10,
    "intro": "A field guide to looking closely. We chose seven labels for what they can teach the eye about a different element of dress, from the weight of an embellishment to the shape of a sleeve.",
    "entries": [
      {
        "title": "Lisa Folawiyo",
        "body": "Start with the beadwork. Follow a single hand-finished line across the printed fabric and see where the two patterns part company.",
        "url": "https://www.lisafolawiyo.com/archive-edit"
      },
      {
        "title": "Thebe Magugu",
        "body": "Read the collection notes before looking at the clothes. Consider how the South African stories that inform a collection change your reading of a print.",
        "url": "https://thebemagugu.com/pages/about"
      },
      {
        "title": "MAXHOSA AFRICA",
        "body": "Study the repeat in a knitted sweater, then find the point at which it meets the cuff. An edge can be as deliberate as a centrepiece.",
        "url": "https://maxhosa.africa/collections/sweaters"
      },
      {
        "title": "Christie Brown",
        "body": "Look at the balance of a silhouette from shoulder to waist. The Accra house rewards a second look at the way tailoring frames the body.",
        "url": "https://christiebrownonline.com/en-gh/pages/about-us"
      },
      {
        "title": "Studio 189",
        "body": "The hand-batik process begins long before a garment is cut. Look for the traces of the maker where wax has held the dye at bay.",
        "url": "https://studiooneeightynine.com/pages/craftsmanship-hand-batiking"
      },
      {
        "title": "Lanre Da Silva Ajayi",
        "body": "Compare a velvet column with a tulle gown. Imagine walking through a door in each and watching what happens to the hem.",
        "url": "https://lanredasilvaajayi.com/"
      },
      {
        "title": "Orange Culture",
        "body": "Go back through the lookbooks. Notice how a change in the volume of a shirt alters the apparent width of the trousers below it.",
        "url": "https://orangeculture.com.ng/collections"
      }
    ]
  },
  {
    "title": "Five watches, five feats of craft",
    "topic": "Watches",
    "path": "/list/watchmaking",
    "photo": 13,
    "intro": "A watch can solve a problem with a hinge, a bezel or an almost imperceptible movement. Here are five details worth looking for at the counter.",
    "entries": [
      {
        "title": "Patek Philippe 5270P-014",
        "body": "A perpetual calendar shares the dial with a chronograph. Try finding the leap-year indication without losing sight of the time.",
        "url": "https://www.patek.com/en/collection/grand-complications/5270p-014"
      },
      {
        "title": "Jaeger-LeCoultre Reverso",
        "body": "Turn the case in its cradle. The pleasure of the Reverso lies as much in that small mechanical gesture as in the face it protects.",
        "url": "https://press.jaeger-lecoultre.com/reverso/"
      },
      {
        "title": "Rolex Submariner",
        "body": "Line the rotating bezel up with the minute hand. An interval of time becomes something you can see at a glance.",
        "url": "https://www.rolex.com/en-us/watches/submariner"
      },
      {
        "title": "Cartier Tank",
        "body": "Trace the parallel sides of the case into the strap. Those two lines make the silhouette recognisable from across a table.",
        "url": "https://int.cartier.com/en/collections/watches/all-watches/tank-de-cartier-watches.html"
      },
      {
        "title": "Grand Seiko Spring Drive",
        "body": "Watch the seconds hand travel across the dial. The continuous glide gives a familiar minute a very different rhythm.",
        "url": "https://www.grand-seiko.com/us-en/collections/movement/springdrive"
      }
    ]
  }
]
export const weekend = [
  {
    "title": "Saturday morning · District Six",
    "body": "Reserve your visit to the District Six Museum before the weekend. Begin with the street names. The story of forced removals is told through the neighbourhood its residents remember. Give the photographs and personal accounts time before you look for the streets on a present-day map.",
    "url": "https://www.districtsix.co.za/museum-information/"
  },
  {
    "title": "Saturday afternoon · The waterfront",
    "body": "Head to the old power station at the V&A Waterfront for lunch at Time Out Market. If you are travelling together, order from different kitchens and share the table. Then walk to Silo Square.",
    "url": "https://www.waterfront.co.za/eat-and-drink/time-out-market-cape-town"
  },
  {
    "title": "Saturday evening · Silo Square",
    "body": "Leave most of the afternoon for Zeitz MOCAA. The grain silo has become a home for contemporary African art. Choose one gallery to return to before closing. Finish the day upstairs at The Silo Hotel, where the curved panes make a mosaic of the harbour. Reserve separately and check museum hours before you set out.",
    "url": "https://zeitzmocaa.museum/plan-your-visit/"
  },
  {
    "title": "Sunday morning · Above the trees",
    "body": "At Kirstenbosch, take the steel and timber walkway through the arboretum. Stop once among the branches and again as the view opens towards the mountains. Notice how quickly the sound of the garden changes with the height of the path.",
    "url": "https://www.sanbi.org/gardens/kirstenboch/history/kirstenbosch-nbg-arboretum/"
  },
  {
    "title": "Sunday afternoon · Constantia",
    "body": "Book a late lunch at the Bistro at Klein Constantia. Ask what is in season and how the kitchen uses it. If you plan to taste the wines, arrange a driver in advance. Our last stop is the estate’s story of Vin de Constance, a wine whose character owes much to the decision to pick the fruit in stages.",
    "url": "https://www.kleinconstantia.com/experiences/"
  }
]
export const interviews = ['the-frequency-of-success','the-legacy-ola-brown'].map((slug,i)=>{
  const a=articles.find(x=>x.slug===slug)
  return {title:['Chris Ubosi','Dr. Ola Brown'][i],body:a.dek, path:'/editions/'+a.editionNo+'#'+slug,image:a.img,alt:a.alt,topic:'Issue '+a.editionNo}
})
export const rooms = [
  {path:'/gentleman',title:'The Gentleman’s Room',topic:'Style',photo:9,intro:'A field guide to getting dressed, from the first fitting to the last small detail.',entries:[
    ['The fitting','Take the shirt and shoes you plan to wear with the suit. A centimetre of cuff is easier to judge when you can see it against your own wrist. Sit down as well as standing in front of the mirror.'],
    ['The shoe','Put the leather beside the trouser cloth in daylight. A dark brown that looks almost black indoors can bring out unexpected warmth in grey flannel. Check the break of the trouser over the shoe before the tailor pins the hem.'],
    ['A personal finish','Try a fragrance on an ordinary day before wearing it to a celebration. Revisit it after lunch. The scent you still enjoy then is the one worth remembering.']
  ],links:['/style/huntsman-savile-row','/list/watchmaking']},
  {path:'/couture',title:'The Couture Room',topic:'Style',photo:10,intro:'A view from the Lagos runway, with an eye on what happens between the first sketch and the final turn.',entries:[
    ['The first look','At a show, try following one hemline all the way down the runway. Some fabrics float ahead of the foot. Others hold their shape until the model turns. That fraction of a second tells you something a still portrait cannot.'],
    ['The second look','Now follow a seam. When a large print crosses it, does the motif continue, reverse or abruptly change scale? A cutter can use any of those choices to redirect the eye.']
  ],links:['/list/african-fashion','/style/gold-couture']},
  {path:'/spaces',title:'Extraordinary Spaces',topic:'Living',photo:19,intro:'Our first study begins in a living room in Old Montreal. The question is where a guest would choose to sit.',entries:[
    ['Walk the room','Trace the route from the entrance to the most inviting seat. A small shift of the coffee table can turn a tight squeeze into an easy approach without moving the sofa.'],
    ['After dark','At dusk, turn off the overhead lights and switch on one reading lamp. Sit in each chair. If the lamp catches your eye before it lights the page, try moving it a little behind your shoulder.']
  ],links:['/living/rooms-that-invite-you-to-linger','/list/african-hotels']},
  {path:'/garage',title:'The ÉCLAT Garage',topic:'Motoring',photo:11,intro:'An exterior study of the Rolls-Royce Phantom VIII and a look inside one very personal commission.',entries:[
    ['A view from above','Look at the width of the bonnet beside the glasshouse. From above, the long stretch between the grille and the windscreen gives the car much of its formality. Trace the line from the front wing to the rear door.'],
    ['A different vantage point','Take the passenger’s seat and the proportions change. The width that dominates the street becomes a long horizontal space for art. In one Phantom, South African artist Esther Mahlangu made that space her own.']
  ],links:['/motoring/esther-mahlangu-phantom','/living/road-bicycle-design']}
]
export const letter = 'I started ÉCLAT to share stories about people doing extraordinary things and places worth getting to know. I wanted African stories to sit at the heart of a magazine that looks out at the world with curiosity. In this issue, I’m especially pleased to share our conversation with Chris Ubosi and take you through a weekend in Lagos.'
export const journal = [
  {path:'/passport',title:'The ÉCLAT Passport',topic:'Travel',intro:'Where would you like to go? Search a city for local highlights and trip planning, or browse our editors’ guides by country or region.',photo:0},
  {path:'/list',title:'The ÉCLAT List',topic:'Culture',intro:'Four collections chosen by our editors. Each selection starts with a detail worth a closer look.',photo:12},
  {path:'/interviews',title:'The ÉCLAT Interview',topic:'People',intro:'Conversations from the magazine. Select an interview to find it in the original edition.',image:interviews[0].image},
  {path:'/editors-letter',title:'Letter from the Editor',topic:'Magazine',intro:'Ebuka Osuorah on the people and places behind The Legacy of Giving.',image:editions.find(e=>e.no===4).img},
  ...rooms,...lists,
  {path:'/list/cities',title:'Ten cities worth a journey',topic:'Travel',photo:3,intro:'We chose these cities for a single experience worth building a day around. Follow the links to plan a visit.'},
  ...cities.slice(1).map(c=>({...c,title:c.city==='Cape Town'?'48 Hours in Cape Town':c.city+' · '+c.country,topic:'Travel',intro:c.body})),
].map(item=>{
  const image=photographs[item.photo]?.image || item.image
  const body=[item.intro,item.country,item.region,...(item.entries||[]).flatMap(e=>Array.isArray(e)?e:[e.title,e.body]),item.path==='/travel/cape-town'?weekend.map(e=>e.body).join(' '):''].join(' ')
  const meta={title:item.title+' — ÉCLAT',og:image,description:item.intro}
  if(item.city || item.entries || item.path==='/list/cities') {
    meta.type='article'
    meta.jsonLd={'@context':'https://schema.org','@type':'Article',headline:item.title,image:SITE.url+image,mainEntityOfPage:SITE.url+item.path,author:{'@type':'Organization',name:'ÉCLAT Lifestyle Magazine'}}
  }
  return {...item,body,image,meta}
})
export const pageAt = path=>journal.find(s=>s.path===path)
