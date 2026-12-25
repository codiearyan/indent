const DAY_NAMES: Record<string, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday'
}

export function dayName(day: string): string {
  return DAY_NAMES[day] ?? day
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export function placesText(placesLeft: number): string {
  if (placesLeft === 0) return 'Full'
  return placesLeft === 1 ? '1 place left' : `${placesLeft} places left`
}
