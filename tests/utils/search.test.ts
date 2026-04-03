import { describe, it, expect } from 'vitest'
import { getSnippet, queryIndex, search } from '../../src/utils/search'
import type { SearchIndex } from '../../src/utils/search'
import type { FileNode } from '../../src/types'

function mockFile(name: string, extension = 'md', path = name): FileNode {
  return {
    name,
    path,
    kind: 'file',
    extension,
    handle: {} as FileSystemFileHandle,
  }
}

function mockDir(name: string, children: FileNode[] = []): FileNode {
  return {
    name,
    path: name,
    kind: 'directory',
    handle: {} as FileSystemDirectoryHandle,
    children,
  }
}

describe('getSnippet', () => {
  it('returns text around the match', () => {
    const content = 'The quick brown fox jumps over the lazy dog'
    const matchIndex = content.indexOf('fox')
    const snippet = getSnippet(content, matchIndex, 3, 10)
    expect(snippet).toContain('fox')
  })

  it('adds leading ellipsis when start is truncated', () => {
    const content = 'a'.repeat(100) + 'match' + 'b'.repeat(100)
    const matchIndex = content.indexOf('match')
    const snippet = getSnippet(content, matchIndex, 5, 10)
    expect(snippet).toMatch(/^…/)
  })

  it('adds trailing ellipsis when end is truncated', () => {
    const content = 'match' + 'b'.repeat(100)
    const matchIndex = 0
    const snippet = getSnippet(content, matchIndex, 5, 10)
    expect(snippet).toMatch(/…$/)
  })

  it('normalizes newlines to spaces', () => {
    const content = 'line one\nline two\nmatch\nline four'
    const matchIndex = content.indexOf('match')
    const snippet = getSnippet(content, matchIndex, 5, 20)
    expect(snippet).not.toContain('\n')
  })
})

describe('queryIndex', () => {
  const index: SearchIndex = {
    entries: [
      {
        file: mockFile('readme.md', 'md', 'readme.md'),
        content: 'This is the readme file with important project info',
      },
      {
        file: mockFile('guide.md', 'md', 'docs/guide.md'),
        content: 'A step by step guide to getting started with the project',
      },
    ],
  }

  it('returns empty array for empty query', () => {
    expect(queryIndex(index, '')).toHaveLength(0)
  })

  it('returns empty array for whitespace-only query', () => {
    expect(queryIndex(index, '   ')).toHaveLength(0)
  })

  it('matches content case-insensitively', () => {
    const results = queryIndex(index, 'README')
    expect(results).toHaveLength(1)
    expect(results[0].matchType).toBe('content')
    expect(results[0].file.name).toBe('readme.md')
  })

  it('returns snippet for content match', () => {
    const results = queryIndex(index, 'step by step')
    expect(results[0].snippet).toBeDefined()
    expect(results[0].snippet).toContain('step by step')
  })

  it('returns no results for unmatched query', () => {
    expect(queryIndex(index, 'zzznomatch')).toHaveLength(0)
  })
})

describe('search', () => {
  const tree: FileNode[] = [
    mockDir('docs', [
      mockFile('architecture.md', 'md', 'docs/architecture.md'),
    ]),
    mockFile('readme.md', 'md', 'readme.md'),
  ]

  const index: SearchIndex = {
    entries: [
      { file: tree[0].children![0], content: 'System architecture overview' },
      { file: tree[1], content: 'Project readme introduction' },
    ],
  }

  it('matches file names', () => {
    const results = search(tree, index, 'readme')
    expect(results.some((r) => r.file.name === 'readme.md')).toBe(true)
  })

  it('matches folder names', () => {
    const results = search(tree, index, 'docs')
    expect(results.some((r) => r.file.name === 'docs')).toBe(true)
  })

  it('does not duplicate a file matched by both name and content', () => {
    const results = search(tree, index, 'readme')
    const readmeMatches = results.filter((r) => r.file.name === 'readme.md')
    expect(readmeMatches).toHaveLength(1)
  })
})
