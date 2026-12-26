// Ticket: nothing is ever overdue, and Petronella does not believe it.
//
// Task 1: write the type of a hire, and use it in place of every any.
// Task 2: fix what the compiler finds.
// Task 3: stop believing the file: check every hire that comes in.

// The hires that are out now, from the text of hires.json.
export function readHires(text: string): any {
  return JSON.parse(text)
}

// The ids of the hires that should have been back before today, like '2027-03-14'.
export function overdue(hires: any, today: string): string[] {
  const late: string[] = []
  for (const hire of hires) {
    if (hire.dueBack < today) late.push(hire.id)
  }
  return late
}

export function reminder(hire: any): string {
  return `Dear ${hire.name}, your ${hire.costume} was due back on ${hire.dueBack}.`
}

// The numbers to call, without spaces, of everybody who left one.
export function phoneList(hires: any): string[] {
  return hires.map((hire: any) => hire.phone.replaceAll(' ', ''))
}
