export const lagosWeekend = {
  title: '48 Hours in Lagos',
  path: '/48-hours-in/lagos',
  image: '/assets/images/travel/lagos-victoria-island.jpg',
  alt: 'Buildings on Victoria Island, Lagos, viewed from the water.',
  imageSource: 'https://commons.wikimedia.org/wiki/File:Lagos_Victoria_Island.jpg',
  intro: 'Spend Saturday with Nigerian art and food, then give Sunday morning to the trees and trails of Lekki.',
  days: [
    {
      id: 'saturday',
      day: 'Saturday',
      theme: 'Art and a long lunch',
      stops: [
        {
          time: 'Morning',
          title: 'Nike Art Gallery',
          location: 'Lekki Phase I',
          note: 'Start with a slow circuit of the gallery. Pick one work you want to see twice. On the second pass, look at what the artist did with scale, color or texture.',
          href: 'https://nikeartfoundation.com/',
          link: 'Nike Art Foundation',
        },
        {
          time: 'Afternoon',
          title: 'Lunch at Terra Kulture',
          location: 'Victoria Island',
          note: 'Order jollof rice and leave time to linger over the meal. Give yourself a generous gap for the drive from the gallery and let lunch be the main event of the afternoon.',
          href: 'https://restaurant.terrakulture.com/',
          link: 'Terra Kulture Restaurant',
        },
      ],
    },
    {
      id: 'sunday',
      day: 'Sunday',
      theme: 'A morning among the trees',
      stops: [
        {
          time: 'Morning',
          title: 'Lekki Conservation Centre',
          location: 'Lekki',
          note: 'Give the morning to the reserve. Start with the nature trail and ask about the canopy walk when you arrive. Take a moment to listen when the path gets quiet.',
          href: 'https://ncfnigeria.org/our-centers/',
          link: 'Nigerian Conservation Foundation',
        },
        {
          time: 'Afternoon',
          title: 'An unhurried lunch in Lekki',
          location: 'Lekki',
          note: 'Stay in the area for lunch and leave the rest of the afternoon open. If there’s one work from Saturday you keep thinking about, write down the artist’s name or follow up with the gallery before you leave Lagos.',
        },
      ],
    },
  ],
}
