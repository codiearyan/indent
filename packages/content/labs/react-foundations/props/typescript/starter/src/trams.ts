export type Tram = {
  number: number
  name: string
  built: number
}

// The trams in the shed today, in the order they stand.
export const trams: Tram[] = [
  { number: 7, name: 'The Kettleby Car', built: 1904 },
  { number: 14, name: 'The Foundry Belle', built: 1911 },
  { number: 22, name: 'The Wenlow Open-top', built: 1926 }
]
