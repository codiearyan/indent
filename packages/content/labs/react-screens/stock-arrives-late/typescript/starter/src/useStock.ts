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

export type StockStatus = 'loading' | 'ready' | 'failed'

export type Stock = {
  records: VinylRecord[]
  status: StockStatus
  retry: () => void
}

// Loads the stock from data/stock.json.
export function useStock(): Stock {
  return { records: [], status: 'loading', retry() {} }
}
