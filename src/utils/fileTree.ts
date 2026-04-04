import type { FileNode } from '../types'
import { sortNodes } from './fileSystem'

export function getSiblingItems(nodes: FileNode[], targetPath: string): FileNode[] {
  const parent = findParentOfPath(nodes, targetPath)
  if (!parent) return []

  return sortNodes(parent.children.filter((node) => node.path !== targetPath))
}

export function findNodeByPath(nodes: FileNode[], targetPath: string): FileNode | null {
  for (const node of nodes) {
    if (node.path === targetPath) return node

    if (node.children) {
      const match = findNodeByPath(node.children, targetPath)
      if (match) return match
    }
  }

  return null
}

export function getParentPath(path: string): string | null {
  const separatorIndex = path.lastIndexOf('/')
  if (separatorIndex === -1) return null
  return path.slice(0, separatorIndex)
}

export function revealNode(nodes: FileNode[], targetPath: string): FileNode[] {
  return nodes.map((node) => revealNodeRecursive(node, targetPath).node)
}

function revealNodeRecursive(
  node: FileNode,
  targetPath: string
): { node: FileNode; containsTarget: boolean } {
  if (node.path === targetPath) {
    if (node.kind === 'directory') {
      return { node: { ...node, isExpanded: true }, containsTarget: true }
    }
    return { node, containsTarget: true }
  }

  if (node.kind !== 'directory' || !node.children) {
    return { node, containsTarget: false }
  }

  let containsTarget = false
  const children = node.children.map((child) => {
    const result = revealNodeRecursive(child, targetPath)
    if (result.containsTarget) containsTarget = true
    return result.node
  })

  return {
    node: containsTarget ? { ...node, isExpanded: true, children } : { ...node, children },
    containsTarget,
  }
}

function findParentOfPath(
  nodes: FileNode[],
  targetPath: string,
  parent: FileNode | null = null
): { children: FileNode[] } | null {
  for (const node of nodes) {
    if (node.path === targetPath) {
      return parent ? { children: parent.children ?? [] } : { children: nodes }
    }

    if (node.children) {
      const match = findParentOfPath(node.children, targetPath, node)
      if (match) return match
    }
  }

  return null
}
