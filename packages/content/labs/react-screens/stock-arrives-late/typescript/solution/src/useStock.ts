import { useEffect, useState } from 'react'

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

export function useStock(): Stock {
  const [records, setRecords] = useState<VinylRecord[]>([])
  const [status, setStatus] = useState<StockStatus>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    setStatus('loading')
    fetch('data/stock.json')
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}`)
        return response.json()
      })
      .then((data: VinylRecord[]) => {
        if (ignore) return
        setRecords(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!ignore) setStatus('failed')
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  return { records, status, retry: () => setAttempt((n) => n + 1) }
}
