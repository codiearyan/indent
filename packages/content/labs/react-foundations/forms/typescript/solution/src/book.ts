export type Entry = {
  id: string
  name: string
  from: string
  comment: string
}

// The longest comment the visitor book takes, in characters.
export const MAX_COMMENT = 140

// What visitors wrote before the book moved to the screen.
export const earlier: Entry[] = [
  { id: 'e-1', name: 'Priya and Sam', from: 'Wenlow', comment: 'The open-top was the best part. We waved at everyone.' },
  { id: 'e-2', name: 'Gareth Pugh', from: 'Kettleby', comment: 'My grandad drove tram 14. Lovely to see it shine.' }
]
