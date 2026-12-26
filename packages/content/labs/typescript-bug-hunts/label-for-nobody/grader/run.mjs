const rack = () => [
  { id: 'C-70', name: 'Green tights', rail: 5, size: 's' },
  { id: 'C-71', name: 'Paper crown', rail: 1 }
]

export const moved = ({ moveTo }) => {
  const costumes = rack()
  return [moveTo(costumes, 'C-71', 9), costumes.map(({ rail }) => rail)]
}

export const notMoved = ({ moveTo }) => {
  const costumes = rack()
  return [moveTo(costumes, 'C-79', 9), costumes.map(({ rail }) => rail)]
}
