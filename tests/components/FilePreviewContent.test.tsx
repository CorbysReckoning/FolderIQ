import { describe, expect, it } from 'vitest'
import { supportsInlinePreview } from '../../src/utils/filePreview'
import type { FileNode } from '../../src/types'

function makeFile(extension: string): FileNode {
  return {
    name: `file.${extension}`,
    path: `docs/file.${extension}`,
    kind: 'file',
    extension,
    handle: {} as FileSystemFileHandle,
  }
}

describe('supportsInlinePreview', () => {
  it('supports phase 1 preview file types', () => {
    expect(supportsInlinePreview(makeFile('pdf'))).toBe(true)
    expect(supportsInlinePreview(makeFile('png'))).toBe(true)
    expect(supportsInlinePreview(makeFile('txt'))).toBe(true)
    expect(supportsInlinePreview(makeFile('csv'))).toBe(true)
    expect(supportsInlinePreview(makeFile('json'))).toBe(true)
  })

  it('keeps office files on the fallback detail surface for now', () => {
    expect(supportsInlinePreview(makeFile('docx'))).toBe(false)
    expect(supportsInlinePreview(makeFile('pptx'))).toBe(false)
    expect(supportsInlinePreview(makeFile('xlsx'))).toBe(false)
  })
})
