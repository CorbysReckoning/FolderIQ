import { describe, expect, it } from 'vitest'
import type { FileNode } from '../../src/types'
import { getSiblingItems, revealNode } from '../../src/utils/fileTree'

function makeFile(name: string, path: string, extension: string): FileNode {
  return {
    name,
    path,
    kind: 'file',
    extension,
    handle: {} as FileSystemFileHandle,
  }
}

describe('getSiblingItems', () => {
  it('returns sibling files and folders excluding the current node', () => {
    const tree: FileNode[] = [
      {
        name: 'docs',
        path: 'docs',
        kind: 'directory',
        handle: {} as FileSystemDirectoryHandle,
        children: [
          makeFile('index.md', 'docs/index.md', 'md'),
          makeFile('notes.txt', 'docs/notes.txt', 'txt'),
          {
            name: 'assets',
            path: 'docs/assets',
            kind: 'directory',
            handle: {} as FileSystemDirectoryHandle,
            children: [],
          },
        ],
      },
    ]

    const siblings = getSiblingItems(tree, 'docs/index.md')

    expect(siblings.map((node) => node.path)).toEqual([
      'docs/assets',
      'docs/notes.txt',
    ])
  })
})

describe('revealNode', () => {
  it('expands ancestors for a selected file', () => {
    const tree: FileNode[] = [
      {
        name: 'docs',
        path: 'docs',
        kind: 'directory',
        handle: {} as FileSystemDirectoryHandle,
        isExpanded: false,
        children: [
          {
            name: 'guides',
            path: 'docs/guides',
            kind: 'directory',
            handle: {} as FileSystemDirectoryHandle,
            isExpanded: false,
            children: [
              makeFile('index.md', 'docs/guides/index.md', 'md'),
            ],
          },
        ],
      },
    ]

    const revealed = revealNode(tree, 'docs/guides/index.md')
    const docs = revealed[0]
    const guides = docs.children?.[0]

    expect(docs.isExpanded).toBe(true)
    expect(guides?.isExpanded).toBe(true)
  })
})
