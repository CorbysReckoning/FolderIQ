import { describe, expect, it } from 'vitest'
import type { FileNode } from '../../src/types'
import { getFileGroup, getFileTypeLabel } from '../../src/utils/fileTypes'

function makeNode(kind: FileNode['kind'], extension?: string): FileNode {
  return {
    name: kind === 'directory' ? 'docs' : `file.${extension}`,
    path: kind === 'directory' ? 'docs' : `docs/file.${extension}`,
    kind,
    extension,
    handle: {} as FileSystemDirectoryHandle | FileSystemFileHandle,
  }
}

describe('getFileGroup', () => {
  it('groups directories first', () => {
    expect(getFileGroup(makeNode('directory'))).toBe('folders')
  })

  it('groups common file types into the expected sections', () => {
    expect(getFileGroup(makeNode('file', 'md'))).toBe('markdown')
    expect(getFileGroup(makeNode('file', 'pdf'))).toBe('documents')
    expect(getFileGroup(makeNode('file', 'xlsx'))).toBe('spreadsheets')
    expect(getFileGroup(makeNode('file', 'pptx'))).toBe('slides')
    expect(getFileGroup(makeNode('file', 'png'))).toBe('images')
  })
})

describe('getFileTypeLabel', () => {
  it('returns human-readable labels', () => {
    expect(getFileTypeLabel(makeNode('directory'))).toBe('Folder')
    expect(getFileTypeLabel(makeNode('file', 'md'))).toBe('Markdown')
    expect(getFileTypeLabel(makeNode('file', 'csv'))).toBe('CSV')
    expect(getFileTypeLabel(makeNode('file', 'abc'))).toBe('ABC')
  })
})
