import { describe, it, expect, vi } from 'vitest'
import { isBrowserSupported, readFile, sortNodes } from '../../src/utils/fileSystem'
import type { FileNode } from '../../src/types'

describe('isBrowserSupported', () => {
  it('returns true when showDirectoryPicker is present', () => {
    vi.stubGlobal('window', { showDirectoryPicker: vi.fn() })
    expect(isBrowserSupported()).toBe(true)
  })

  it('returns false when showDirectoryPicker is absent', () => {
    vi.stubGlobal('window', {})
    expect(isBrowserSupported()).toBe(false)
  })
})

describe('sortNodes', () => {
  it('puts directories before files', () => {
    const nodes: FileNode[] = [
      { name: 'readme.md', path: 'readme.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
      { name: 'docs', path: 'docs', kind: 'directory', handle: {} as FileSystemDirectoryHandle },
    ]
    const sorted = sortNodes(nodes)
    expect(sorted[0].kind).toBe('directory')
    expect(sorted[1].kind).toBe('file')
  })

  it('sorts alphabetically within each group', () => {
    const nodes: FileNode[] = [
      { name: 'zebra.md', path: 'zebra.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
      { name: 'apple.md', path: 'apple.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
    ]
    const sorted = sortNodes(nodes)
    expect(sorted[0].name).toBe('apple.md')
    expect(sorted[1].name).toBe('zebra.md')
  })
})

describe('readFile', () => {
  it('reads text content from a file handle', async () => {
    const mockHandle = {
      getFile: vi.fn().mockResolvedValue({
        text: vi.fn().mockResolvedValue('hello world'),
      }),
    } as unknown as FileSystemFileHandle

    const content = await readFile(mockHandle)
    expect(content).toBe('hello world')
  })
})
