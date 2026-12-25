export type VinylRecord = {
  id: string
  title: string
  artist: string
  year: number
  genre: string
  condition: string
  price: number
  sold: boolean
  sleeve: string
}

export const stock: VinylRecord[] = [
  {
    id: 'sw-101',
    title: 'Low Tide Sessions',
    artist: 'Marisol Quint Trio',
    year: 1971,
    genre: 'Jazz',
    condition: 'Very good',
    price: 32,
    sold: false,
    sleeve: '#2f5d62'
  },
  {
    id: 'sw-102',
    title: 'Paper Moon Engine',
    artist: 'The Driftwood Collective',
    year: 1978,
    genre: 'Rock',
    condition: 'Good',
    price: 18,
    sold: true,
    sleeve: '#b5523b'
  },
  {
    id: 'sw-103',
    title: 'Copper Wire Blues',
    artist: 'Otis Fenwick',
    year: 1966,
    genre: 'Blues',
    condition: 'Fair',
    price: 14,
    sold: false,
    sleeve: '#8a6f3e'
  },
  {
    id: 'sw-104',
    title: 'Neon Orchard',
    artist: 'Kestrel and Vine',
    year: 1983,
    genre: 'Electronic',
    condition: 'Near mint',
    price: 40,
    sold: false,
    sleeve: '#5b3f8c'
  },
  {
    id: 'sw-105',
    title: 'Songs for a Slow Train',
    artist: 'Ada Brannigan',
    year: 1974,
    genre: 'Folk',
    condition: 'Very good',
    price: 22,
    sold: false,
    sleeve: '#6d8b5a'
  },
  {
    id: 'sw-106',
    title: 'Midnight at the Laundrette',
    artist: 'Rhoda and the Spinners',
    year: 1969,
    genre: 'Soul',
    condition: 'Good',
    price: 27,
    sold: true,
    sleeve: '#c08a2d'
  },
  {
    id: 'sw-107',
    title: 'Static Garden',
    artist: 'Pale Comet',
    year: 1987,
    genre: 'Rock',
    condition: 'Very good',
    price: 19,
    sold: false,
    sleeve: '#3d4f73'
  },
  {
    id: 'sw-108',
    title: 'Blue Hour Variations',
    artist: 'Teodor Lisk Quartet',
    year: 1959,
    genre: 'Jazz',
    condition: 'Good',
    price: 45,
    sold: false,
    sleeve: '#244a6b'
  }
]
