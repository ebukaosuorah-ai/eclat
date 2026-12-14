// The campaign starts Monday, December 14, 2026 at 08:00 in Minnesota.
const central = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', hourCycle: 'h23',
})
const firstMonday = Date.UTC(2026, 11, 14, 8)
const week = 7 * 86400000

export const rotation = [
  {slug:'the-seven-year-promise', file:'the-seven-year-promise-film', duration:'1:19',
    alt:'Obinna looking back through the bus window on his way to Nnewi',
    line:'Seven years to learn a trade. One carton missing.'},
  {slug:'heir-to-the-obi', duration:'1:19',
    alt:'A young boy glancing sideways after tasting the kola nut',
    line:'When the first son needs help, who does he turn to?'},
  {slug:'we-come-from-kings', duration:'0:24', captions:'outro',
    alt:'Children listening to an elder beneath a tree',
    line:'Gold could cross a desert. Who inherits the stories?'},
  {slug:'african-folklores', poster:'grandmother', duration:'0:24', captions:'outro',
    alt:'Grandmother telling stories to the children at dusk',
    line:'There’s a feast in the sky. How will Tortoise get home?'},
  {slug:'under-the-baobab', duration:'0:24', captions:'outro',
    alt:'Sunlight shining through the branches of a baobab',
    line:'One story from each of Africa’s 54 countries. Which will you pass on?'},
  {slug:'make-it-sell-it', duration:'0:24', captions:'outro',
    alt:'A smiling entrepreneur with her products at a market',
    line:'What could you make at home and sell?'},
]

export function weeklyFilm(time) {
  if (!Number.isFinite(time)) return rotation[0]
  const {year,month,day,hour} = Object.fromEntries(
    central.formatToParts(time).map(({type,value}) => [type, Number(value)])
  )
  // Count calendar weeks in local wall time, including 167- and 169-hour weeks.
  const local = Date.UTC(year, month-1, day, hour)
  const index = Math.max(0, Math.floor((local-firstMonday)/week))
  return rotation[index % rotation.length]
}
