import assert from 'node:assert/strict'
import {weeklyFilm,rotation} from '../src/lib/bookRotation.js'
assert.equal(new Set(rotation.map(f=>f.slug)).size,6)
for (let n=0;n<60;n++) {
  const day=new Date(Date.UTC(2026,11,14+n*7)).toISOString().slice(0,10)
  const dst=day>='2027-03-15' && day<'2027-11-08'
  const start=Date.parse(day+(dst?'T13:00Z':'T14:00Z'))
  assert.equal(weeklyFilm(start),rotation[n%6])
  if(n) assert.equal(weeklyFilm(start-1),rotation[(n-1)%6])
}
console.log('60 Monday transitions passed')
