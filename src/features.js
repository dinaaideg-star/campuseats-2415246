
export function filterByTags(items, selectedTags) {
  if (!selectedTags || selectedTags.length === 0) { // no ticks: return all items
    return items
  }

  return items.filter((item) => { // return items that contain all selected tags
    const itemTags = item.tags || []
    return selectedTags.every((tag) => itemTags.includes(tag))
  })
}
