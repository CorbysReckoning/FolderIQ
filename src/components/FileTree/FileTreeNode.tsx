import { memo } from 'react'
import { Text } from '@fluentui/react-components'
import { ChevronRightRegular, FolderRegular } from '@fluentui/react-icons'
import { getFileIcon, OpenFolderRegular } from '../../utils/fileIcons'
import type { FileNode } from '../../types'
import styles from './FileTree.module.css'

interface FileTreeNodeProps {
  node: FileNode
  depth: number
  isSelected: boolean
  onSelect: (node: FileNode) => void
  onToggle: (path: string) => void
  style: React.CSSProperties
}

export const FileTreeNode = memo(function FileTreeNode({
  node,
  depth,
  isSelected,
  onSelect,
  onToggle,
  style,
}: FileTreeNodeProps) {
  const isDirectory = node.kind === 'directory'
  const Icon = isDirectory
    ? node.isExpanded
      ? OpenFolderRegular
      : FolderRegular
    : getFileIcon(node.extension ?? '')

  const handleClick = () => {
    if (isDirectory) {
      onToggle(node.path)
    } else {
      onSelect(node)
    }
  }

  return (
    <div
      style={{ ...style, paddingLeft: depth * 16 + 8 }}
      className={`${styles.row} ${isSelected ? styles.rowSelected : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-selected={isSelected}
    >
      {isDirectory && (
        <ChevronRightRegular
          className={`${styles.chevron} ${node.isExpanded ? styles.chevronExpanded : ''}`}
        />
      )}
      {!isDirectory && <span style={{ width: 16 }} />}
      <Icon className={styles.icon} />
      <Text className={styles.name} title={node.name}>{node.name}</Text>
      {isDirectory && node.fileCount !== undefined && (
        <Text className={styles.fileCount}>{node.fileCount}</Text>
      )}
    </div>
  )
})
