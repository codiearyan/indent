// The museum's line, from the depot out to Pithead, and the trams running on it today.
export const stops = ['Coalbrook Depot', 'Foundry Lane', 'Market Cross', 'Kettleby Road', 'Wenlow Green', 'Pithead']

export type Tram = {
  number: number
  name: string
}

export const running: Tram[] = [
  { number: 7, name: 'The Kettleby Car' },
  { number: 14, name: 'The Foundry Belle' },
  { number: 22, name: 'The Wenlow Open-top' }
]
