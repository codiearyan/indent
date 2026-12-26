// Ticket: nothing is ever overdue, and Petronella does not believe it.
//
// Task 1: write the type of a hire, and use it in place of every any.
// Task 2: fix what the compiler finds.
// Task 3: stop believing the file: check every hire that comes in.

export type Hire = {
  id: string
  customer: string
  costume: string
  returnBy: string
  phone?: string
}

function isHire(value: unknown): value is Hire {
  if (typeof value !== 'object' || value === null) return false
  const { id, customer, costume, returnBy, phone } = value as Record<string, unknown>
  return (
    [id, customer, costume, returnBy].every((field) => typeof field === 'string') &&
    (phone === undefined || typeof phone === 'string')
  )
}

// The hires that are out now, from the text of hires.json.
export function readHires(text: string): Hire[] {
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data)) throw new Error('The file is not a list of hires')
  return data.map((entry: unknown, i) => {
    if (!isHire(entry)) throw new Error(`Hire ${i + 1} in the file is not a hire`)
    return entry
  })
}

// The ids of the hires that should have been back before today, like '2027-03-14'.
export function overdue(hires: Hire[], today: string): string[] {
  const late: string[] = []
  for (const hire of hires) {
    if (hire.returnBy < today) late.push(hire.id)
  }
  return late
}

export function reminder(hire: Hire): string {
  return `Dear ${hire.customer}, your ${hire.costume} was due back on ${hire.returnBy}.`
}

// The numbers to call, without spaces, of everybody who left one.
export function phoneList(hires: Hire[]): string[] {
  const numbers: string[] = []
  for (const { phone } of hires) {
    if (phone !== undefined) numbers.push(phone.replaceAll(' ', ''))
  }
  return numbers
}
