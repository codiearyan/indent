/** The nights of a stay as dates: from '2026-08-14' for 2 nights is ['2026-08-14', '2026-08-15']. */
export function nightsOf(arrives: string, nights: number) {
  return Array.from({ length: nights }, (_, i) => {
    const night = new Date(`${arrives}T00:00:00Z`)
    night.setUTCDate(night.getUTCDate() + i)
    return night.toISOString().slice(0, 10)
  })
}
