const good = [
  { id: 'TH-301', customer: 'Nettle Yard', costume: 'crown', returnBy: '2027-06-01' },
  {
    id: 'TH-302',
    customer: 'Brook Lane Choir',
    costume: 'red cloak',
    returnBy: '2027-06-02',
    phone: '01632 960 200'
  },
  { id: 'TH-303', customer: 'Nettle Yard', costume: 'wig', returnBy: '2027-06-03' }
]

const change = (at, patch) =>
  JSON.stringify(good.map((hire, i) => (i === at ? { ...hire, ...patch } : hire)))

export const right = ({ readHires }) => readHires(JSON.stringify(good))
export const extraField = ({ readHires }) => readHires(change(0, { paid: true })).length
export const renamed = ({ readHires }) =>
  readHires(change(1, { returnBy: undefined, backBy: '2027-06-02' }))
export const wrongKind = ({ readHires }) => readHires(change(2, { customer: 77 }))
export const badPhone = ({ readHires }) => readHires(change(0, { phone: 1632960200 }))
export const empty = ({ readHires }) => readHires(JSON.stringify([good[0], good[1], null]))
/** What came through although one thing in hire 2 was wrong. */
export const eachField = ({ readHires }) => {
  const spoilt = ['id', 'customer', 'costume', 'returnBy'].flatMap((field) => [
    [`no ${field}`, { [field]: undefined }],
    [`${field} is a number`, { [field]: 12 }]
  ])
  return [...spoilt, ['phone is null', { phone: null }]].flatMap(([what, patch]) => {
    try {
      readHires(change(1, patch))
      return [what]
    } catch {
      return []
    }
  })
}
export const noList = ({ readHires }) => readHires(JSON.stringify({ hires: good }))
export { good }
