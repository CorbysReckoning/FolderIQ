import { describe, expect, it } from 'vitest'
import type { FileNode } from '../../src/types'
import { formatRecentFileLabel, getRecentFilesForFolder } from '../../src/utils/whatsNew'

function makeFile(name: string, lastModified?: number): FileNode {
  return {
    name,
    path: `docs/${name}`,
    kind: 'file',
    extension: name.split('.').pop(),
    lastModified,
    handle: {} as FileSystemFileHandle,
  }
}

describe('getRecentFilesForFolder', () => {
  it('returns recent files recursively, ordered by last modified descending', () => {
    const folder: FileNode = {
      name: 'docs',
      path: 'docs',
      kind: 'directory',
      handle: {} as FileSystemDirectoryHandle,
      children: [
        makeFile('older.md', 1),
        {
          name: 'nested',
          path: 'docs/nested',
          kind: 'directory',
          handle: {} as FileSystemDirectoryHandle,
          children: [
            makeFile('deep.md', 3),
          ],
        },
        makeFile('newer.md', 2),
      ],
    }

    expect(getRecentFilesForFolder(folder).map((node) => node.name)).toEqual([
      'deep.md',
      'newer.md',
      'older.md',
    ])
  })
})

describe('formatRecentFileLabel', () => {
  const now = new Date(2026, 3, 3, 12, 0, 0)

  it('formats today and yesterday labels', () => {
    expect(formatRecentFileLabel(new Date(2026, 3, 3, 3, 0, 0).getTime(), now)).toBe('Updated today')
    expect(formatRecentFileLabel(new Date(2026, 3, 2, 3, 0, 0).getTime(), now)).toBe('Modified yesterday')
  })

  it('formats older dates with a short month/day label', () => {
    expect(formatRecentFileLabel(new Date(2026, 2, 31, 3, 0, 0).getTime(), now)).toMatch(/^Updated /)
  })
})
