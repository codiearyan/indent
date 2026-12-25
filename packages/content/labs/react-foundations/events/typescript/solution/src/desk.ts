// The front desk. On the real desk these ring the bell, print a ticket at the till and add one to
// Elspeth's tally. Here each one writes a line in the Browser panel's console, so you can see it.

export function ringBell(): void {
  console.log('Desk: the bell rings')
}

export function printTicket(kind: string): void {
  console.log(`Desk: printing one ticket, ${kind}`)
}

export function recordAnswer(answer: string): void {
  console.log(`Desk: one more visitor heard about us from ${answer}`)
}
