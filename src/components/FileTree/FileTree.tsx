import { useRef, useMemo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Text } from '@fluentui/react-components'
import { FileTreeNode } from './FileTreeNode'
import { useAppStore } from '../../store/useAppStore'
import type { FileNode } from '../../types'
import styles from './FileTree.module.css'

interface FlatNode {
  node: FileNode
  depth: number
}

function flattenTree(nodes: FileNode[], depth = 0): FlatNode[] {
  const result: FlatNode[] = []
  for (const node of nodes) {
    result.push({ node, depth })
    if (node.kind === 'directory' && node.isExpanded && node.children) {
      result.push(...flattenTree(node.children, depth + 1))
    }
  }
  return result
}

export function FileTree() {
  const fileTree = useAppStore((s) => s.fileTree)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const setSelectedFile = useAppStore((s) => s.setSelectedFile)
  const toggleNodeExpanded = useAppStore((s) => s.toggleNodeExpanded)

  const flatNodes = useMemo(() => flattenTree(fileTree), [fileTree])

  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: flatNodes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 30,
    overscan: 10,
  })

  if (fileTree.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Text>No files to display</Text>
      </div>
    )
  }

  return (
    <div ref={parentRef} className={styles.container}>
      <div
        className={styles.virtualList}
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const { node, depth } = flatNodes[virtualItem.index]
          return (
            <FileTreeNode
              key={node.path}
              node={node}
              depth={depth}
              isSelected={selectedFile?.path === node.path}
              onSelect={setSelectedFile}
              onToggle={toggleNodeExpanded}
              style={{
                position: 'absolute',
                top: virtualItem.start,
                left: 0,
                width: '100%',
                height: virtualItem.size,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
