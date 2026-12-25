export type Tram = {
  number: number
  name: string
  built: number
  story: string
}

// The trams on show in the shed, in the order they stand. Wilf writes the stories.
export const trams: Tram[] = [
  {
    number: 7,
    name: 'The Kettleby Car',
    built: 1904,
    story: 'The oldest tram in the shed. It ran to Kettleby and back for forty years, with a brass bell the driver rang with his foot.'
  },
  {
    number: 14,
    name: 'The Foundry Belle',
    built: 1911,
    story: 'Painted deep red for the foundry workers who rode it at every change of shift. The seats are still the original oak.'
  },
  {
    number: 22,
    name: 'The Wenlow Open-top',
    built: 1926,
    story: 'Built for summer trips to Wenlow, with no roof on the top deck. On wet days it stayed in the shed and the driver polished it.'
  },
  {
    number: 31,
    name: 'The Market Cross Single',
    built: 1938,
    story: 'A short single-deck car for the steep climb to Market Cross. Its last driver still visits on Sundays.'
  }
]
