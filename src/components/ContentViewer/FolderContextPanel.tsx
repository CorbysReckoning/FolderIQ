import { Button, Text, tokens } from '@fluentui/react-components'
import { FolderOpenRegular } from '@fluentui/react-icons'
import { useMemo } from 'react'
import { useAppStore } from '../../store/useAppStore'
import type { FileNode } from '../../types'
import { findNodeByPath, getParentPath, getSiblingItems } from '../../utils/fileTree'
import {
  FILE_GROUP_ORDER,
  getFileGroup,
  getFileGroupLabel,
  getFileTypeLabel,
  type FileGroupKey,
} from '../../utils/fileTypes'
import { renderNodeIcon } from '../../utils/fileIcons'
import styles from './ContentViewer.module.css'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export function FolderContextPanel() {
  const fileTree = useAppStore((s) => s.fileTree)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const selectNode = useAppStore((s) => s.selectNode)

  const groupedItems = useMemo(() => {
    if (!selectedFile || selectedFile.kind !== 'file') {
      return []
    }

    const siblings = getSiblingItems(fileTree, selectedFile.path)
    const groups = new Map<FileGroupKey, FileNode[]>()

    for (const item of siblings) {
      const group = getFileGroup(item)
      const existing = groups.get(group) ?? []
      existing.push(item)
      groups.set(group, existing)
    }

    return FILE_GROUP_ORDER
      .map((group) => ({
        key: group,
        label: getFileGroupLabel(group),
        items: groups.get(group) ?? [],
      }))
      .filter((group) => group.items.length > 0)
  }, [fileTree, selectedFile])

  const parentFolder = useMemo(() => {
    if (!selectedFile || selectedFile.kind !== 'file') return null

    const parentPath = getParentPath(selectedFile.path)
    if (!parentPath) return null

    const node = findNodeByPath(fileTree, parentPath)
    return node?.kind === 'directory' ? node : null
  }, [fileTree, selectedFile])

  if (!selectedFile || selectedFile.kind !== 'file') {
    return null
  }

  return (
    <aside className={styles.contextPanel}>
      <div className={styles.contextPanelHeader}>
        <div className={styles.contextPanelHeaderTop}>
          <div className={styles.contextPanelHeading}>
            <Text className={styles.contextPanelEyebrow}>Folder Context</Text>
            <Text className={styles.contextPanelSubtitle}>Other items in this folder</Text>
          </div>
          {parentFolder && (
            <Button
              appearance="subtle"
              size="small"
              icon={<FolderOpenRegular />}
              className={styles.contextPanelAction}
              onClick={() => selectNode(parentFolder)}
            >
              Open Folder
            </Button>
          )}
        </div>
      </div>

      <div className={styles.contextPanelBody}>
        {groupedItems.length === 0 ? (
          <div className={styles.contextEmptyState}>
            <Text style={{ color: tokens.colorNeutralForeground3 }}>
              No other items were found in this folder.
            </Text>
          </div>
        ) : (
          groupedItems.map((group) => (
            <section key={group.key} className={styles.contextSection}>
              <div className={styles.contextSectionHeader}>
                <Text className={styles.contextSectionTitle}>{group.label}</Text>
                <Text className={styles.contextSectionCount}>({group.items.length})</Text>
              </div>
              <div className={styles.contextList}>
                {group.items.map((item) => {
                  return (
                    <button
                      key={item.path}
                      type="button"
                      className={styles.contextItem}
                      onClick={() => selectNode(item)}
                      title={item.name}
                    >
                      <div className={styles.contextItemIcon}>{renderNodeIcon(item)}</div>
                      <div className={styles.contextItemContent}>
                        <Text className={styles.contextItemName} title={item.name}>
                          {item.name}
                        </Text>
                        <div className={styles.contextItemMeta}>
                          <Text className={styles.contextItemType}>{getFileTypeLabel(item)}</Text>
                          {typeof item.lastModified === 'number' && (
                            <>
                              <span className={styles.contextMetaDot} aria-hidden="true" />
                              <Text className={styles.contextItemDate}>
                                {dateFormatter.format(item.lastModified)}
                              </Text>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </aside>
  )
}
