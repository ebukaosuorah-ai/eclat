// Dates are in America/Chicago. The end date is the first day off-theme.
export const seasonalThemes = [
  { name: 'holiday', start: '2026-11-27', end: '2027-01-11' },
  { name: 'winter', start: '2027-01-11', end: '2027-03-20' },
  { name: 'spring', start: '2027-03-20', end: '2027-06-21' },
  { name: 'summer', start: '2027-06-21', end: '2027-09-22' },
  { name: 'autumn', start: '2027-09-22', end: '2027-11-26' },
  { name: 'holiday', start: '2027-11-26', end: '2028-01-11' },
  // Occasions appear after the seasons so they take precedence.
  { name: 'valentine', start: '2027-02-01', end: '2027-02-15' },
  { name: 'easter', start: '2027-03-22', end: '2027-03-30' },
  { name: 'mothers-day', start: '2027-05-01', end: '2027-05-10' },
]

const chicagoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chicago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function seasonalTheme(time) {
  const day = chicagoDate.format(time)
  return seasonalThemes.findLast(({ start, end }) => start <= day && day < end)?.name
}
