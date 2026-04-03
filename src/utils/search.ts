import type { FileNode, SearchResult } from '../types'

export interface SearchIndex {
  entries: SearchIndexEntry[]
}

export interface SearchIndexEntry {
  file: FileNode
  content: string
}

export async function buildIndex(tree: FileNode[]): Promise<SearchIndex> {
  const entries: SearchIndexEntry[] = []
  await collectEntries(tree, entries)
  return { entries }
}

async function collectEntries(
  nodes: FileNode[],
  entries: SearchIndexEntry[]
): Promise<void> {
  for (const node of nodes) {
    if (node.kind === 'directory' && node.children) {
      await collectEntries(node.children, entries)
    } else if (
      node.kind === 'file' &&
      (node.extension === 'md' || node.extension === 'txt')
    ) {
      try {
        const file = await (node.handle as FileSystemFileHandle).getFile()
        const content = await file.text()
        entries.push({ file: node, content })
      } catch {
        // skip unreadable files silently
      }
    }
  }
}

export function queryIndex(index: SearchIndex, query: string): SearchResult[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  const results: SearchResult[] = []

  for (const entry of index.entries) {
    const contentLower = entry.content.toLowerCase()
    const matchIndex = contentLower.indexOf(q)
    if (matchIndex !== -1) {
      results.push({
        file: entry.file,
        matchType: 'content',
        snippet: getSnippet(entry.content, matchIndex, q.length),
        matchIndex,
      })
    }
  }

  return results
}

export function search(
  tree: FileNode[],
  index: SearchIndex,
  query: string
): SearchResult[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  const results: SearchResult[] = []
  const seen = new Set<string>()

  collectNameMatches(tree, q, results, seen)

  for (const entry of index.entries) {
    if (seen.has(entry.file.path)) continue
    const contentLower = entry.content.toLowerCase()
    const matchIndex = contentLower.indexOf(q)
    if (matchIndex !== -1) {
      results.push({
        file: entry.file,
        matchType: 'content',
        snippet: getSnippet(entry.content, matchIndex, q.length),
        matchIndex,
      })
      seen.add(entry.file.path)
    }
  }

  return results
}

function collectNameMatches(
  nodes: FileNode[],
  query: string,
  results: SearchResult[],
  seen: Set<string>
): void {
  for (const node of nodes) {
    if (node.name.toLowerCase().includes(query)) {
      results.push({ file: node, matchType: 'name' })
      seen.add(node.path)
    }
    if (node.kind === 'directory' && node.children) {
      collectNameMatches(node.children, query, results, seen)
    }
  }
}

export function getSnippet(
  content: string,
  matchIndex: number,
  matchLength: number,
  contextChars = 80
): string {
  const start = Math.max(0, matchIndex - contextChars)
  const end = Math.min(content.length, matchIndex + matchLength + contextChars)
  let snippet = content.slice(start, end).replace(/\n+/g, ' ')
  if (start > 0) snippet = '…' + snippet
  if (end < content.length) snippet = snippet + '…'
  return snippet
}
