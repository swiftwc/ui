import { describe, expect, it } from 'vitest'
import { DIRECT_PARENT_RULES, getAllowedParents } from './index.ts'

describe('getAllowedParents', () => {
  it('returns the plain tag entry', () => {
    expect(getAllowedParents('scroll-view')).toBe(DIRECT_PARENT_RULES['scroll-view'])
  })

  it('prefers the tag[is] entry for customized built-ins', () => {
    expect(getAllowedParents('dialog', 'tab-bar')).toBe(DIRECT_PARENT_RULES['dialog[tab-bar]'])
    expect(getAllowedParents('dialog', 'sheet-view')).toBe(DIRECT_PARENT_RULES.dialog)
  })

  it('returns undefined for tags without a rule', () => {
    expect(getAllowedParents('div')).toBeUndefined()
    expect(getAllowedParents('toString')).toBeUndefined()
  })

  it('only lists tags and parents in lowercase', () => {
    for (const [key, parents] of Object.entries(DIRECT_PARENT_RULES)) {
      expect(key).toBe(key.toLowerCase())
      expect(parents).toContain('template')
    }
  })
})
