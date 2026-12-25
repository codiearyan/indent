export type Child = {
  id: string
  name: string
}

export type WaitingChild = {
  id: string
  name: string
  age: number
  joined: string
}

export type Lesson = {
  title: string
  children: Child[]
  waiting: WaitingChild[]
}

// Saturday's 9:00 beginners' class, as the booking sheet has it, and the children waiting for a
// place. The register lists the class by first name; the waiting list starts in the order the
// children joined it.
export const saturdayLesson: Lesson = {
  title: 'Saturday 9:00 beginners',
  children: [
    { id: 'c-104', name: 'Arlo' },
    { id: 'c-117', name: 'Bronwen' },
    { id: 'c-121', name: 'Esme' },
    { id: 'c-109', name: 'Rory' },
    { id: 'c-126', name: 'Suki' }
  ],
  waiting: [
    { id: 'c-131', name: 'Bodhi', age: 7, joined: '2 May' },
    { id: 'c-138', name: 'Lulu', age: 5, joined: '9 May' },
    { id: 'c-142', name: 'Sorcha', age: 6, joined: '21 May' },
    { id: 'c-145', name: 'Elio', age: 8, joined: '30 May' }
  ]
}
