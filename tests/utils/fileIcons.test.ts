import { describe, it, expect } from 'vitest'
import { getFileIcon } from '../../src/utils/fileIcons'

describe('getFileIcon', () => {
  it('returns an icon component for .md files', () => {
    expect(getFileIcon('md')).toBeDefined()
  })

  it('returns an icon component for .pdf files', () => {
    expect(getFileIcon('pdf')).toBeDefined()
  })

  it('returns an icon component for image extensions', () => {
    expect(getFileIcon('png')).toBeDefined()
    expect(getFileIcon('jpg')).toBeDefined()
    expect(getFileIcon('jpeg')).toBeDefined()
    expect(getFileIcon('gif')).toBeDefined()
  })

  it('returns an icon for unknown extensions (fallback)', () => {
    expect(getFileIcon('xyz')).toBeDefined()
  })

  it('is case-insensitive', () => {
    expect(getFileIcon('MD')).toEqual(getFileIcon('md'))
  })

  it('returns same icon for jpg and jpeg', () => {
    expect(getFileIcon('jpg')).toEqual(getFileIcon('jpeg'))
  })
})
