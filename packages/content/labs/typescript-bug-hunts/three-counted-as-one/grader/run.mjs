const tags = [700100200300400501n, 700100200300400502n, 70010020030040059n]

export const saved = ({ saveTags }) => JSON.parse(saveTags(tags))
export const loaded = ({ loadTags }) => loadTags(JSON.stringify(tags.map(String)))
export const roundTrip = ({ saveTags, loadTags }) => loadTags(saveTags(tags))
export const nothing = ({ saveTags, loadTags }) => loadTags(saveTags([]))
export { tags }
