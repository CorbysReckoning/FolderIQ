import type { FileNode } from '../types'

const ALLOWED_EXTENSIONS = new Set([
  'md', 'txt', 'pdf', 'docx', 'xlsx', 'pptx',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg',
  'csv', 'json', 'xml', 'yaml', 'yml', 'log',
  'ts', 'tsx', 'js', 'jsx', 'css', 'html',
])

export function isBrowserSupported(): boolean {
  return 'showDirectoryPicker' in window
}

export async function pickFolder(): Promise<FileSystemDirectoryHandle> {
  return window.showDirectoryPicker({ mode: 'read' })
}

export async function readFile(handle: FileSystemFileHandle): Promise<string> {
  const file = await handle.getFile()
  return file.text()
}

export async function readDirectory(
  handle: FileSystemDirectoryHandle,
  basePath = ''
): Promise<FileNode[]> {
  const nodes: FileNode[] = []

  for await (const [name, entry] of handle.entries()) {
    const path = basePath ? `${basePath}/${name}` : name

    if (entry.kind === 'directory') {
      const children = await readDirectory(
        entry as FileSystemDirectoryHandle,
        path
      )
      const fileCount = countFiles(children)
      nodes.push({
        name,
        path,
        kind: 'directory',
        handle: entry as FileSystemDirectoryHandle,
        children,
        fileCount,
        isExpanded: false,
      })
    } else {
      const extension = getExtension(name)
      if (!ALLOWED_EXTENSIONS.has(extension)) continue
      const file = await (entry as FileSystemFileHandle).getFile()
      nodes.push({
        name,
        path,
        kind: 'file',
        extension,
        lastModified: file.lastModified,
        handle: entry as FileSystemFileHandle,
      })
    }
  }

  return sortNodes(nodes)
}

export function sortNodes(nodes: FileNode[]): FileNode[] {
  return [...nodes].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1
    return a.name.localeCompare(b.name)
  })
}

function getExtension(name: string): string {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ''
}

function countFiles(nodes: FileNode[]): number {
  return nodes.reduce((count, node) => {
    if (node.kind === 'file') return count + 1
    return count + (node.fileCount ?? 0)
  }, 0)
}
