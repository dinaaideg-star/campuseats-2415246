import { describe, it, expect } from 'vitest'
import { filterByTags } from '../features.js'

// mock data to test
const mockItems = [
  { id: '1', name: 'Veggie Burger', tags: ['vegetarian', 'halal'] },
  { id: '2', name: 'Tofu Salad', tags: ['vegan', 'vegetarian'] },
  { id: '3', name: 'Spicy Wings', tags: ['spicy'] },
]

describe('filterByTags (Dietary tags feature)', () => {
  // Test 1: No ticks
  it('returns all items when no tags are ticked', () => {
    expect(filterByTags(mockItems, [])).toEqual(mockItems)
  })

  // Test 2: One tag
  it('filters by one tag', () => {
    const result = filterByTags(mockItems, ['vegan'])
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Tofu Salad')
  })

  // Test 3: Two tags
  it('filters by two tags (item must have BOTH)', () => {
    const result = filterByTags(mockItems, ['vegetarian', 'halal'])
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Veggie Burger')
  })

  // Test 4: Edge case (no matches)
  it('returns an empty array when no items match the tags', () => {
    const result = filterByTags(mockItems, ['gluten-free'])
    expect(result).toHaveLength(0)
  })
})
