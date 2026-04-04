import type { FileNode } from '../types'

const DEFAULT_LIMIT = 8

export function getRecentFilesForFolder(folder: FileNode | null, limit = DEFAULT_LIMIT): FileNode[] {
  if (!folder || folder.kind !== 'directory' || !folder.children) return []

  return collectFiles(folder.children)
    .sort((left, right) => {
      const leftModified = left.lastModified ?? 0
      const rightModified = right.lastModified ?? 0

      if (leftModified !== rightModified) return rightModified - leftModified
      return left.name.localeCompare(right.name)
    })
    .slice(0, limit)
}

export function formatRecentFileLabel(lastModified?: number, now = new Date()): string {
  if (!lastModified) return 'Recently updated'

  const modifiedDate = new Date(lastModified)
  const today = startOfDay(now)
  const modifiedDay = startOfDay(modifiedDate)
  const diffInDays = Math.round((today.getTime() - modifiedDay.getTime()) / 86_400_000)

  if (diffInDays <= 0) return 'Updated today'
  if (diffInDays === 1) return 'Modified yesterday'

  return `Updated ${modifiedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })}`
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function collectFiles(nodes: FileNode[]): FileNode[] {
  const files: FileNode[] = []

  for (const node of nodes) {
    if (node.kind === 'file') {
      files.push(node)
      continue
    }

    if (node.children) {
      files.push(...collectFiles(node.children))
    }
  }

  return files
}
