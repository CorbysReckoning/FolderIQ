import { Button, Text, Title2, Title3 } from '@fluentui/react-components'
import {
  ArrowExportRegular,
  CalendarRegular,
  FolderOpenRegular,
  NavigationRegular,
} from '@fluentui/react-icons'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { FileNode } from '../../types'
import { renderNodeIcon } from '../../utils/fileIcons'
import { getParentPath } from '../../utils/fileTree'
import { getFileTypeLabel } from '../../utils/fileTypes'
import styles from './ContentViewer.module.css'

interface FileDetailViewProps {
  file: FileNode
  fileSize: number | null
  content: string | null
  readError: string | null
  fallbackMessage?: string | null
  onOpenFile: () => void
  onOpenContainingFolder: () => void
  onRevealInTree: () => void
  siblingCount: number
  children?: (controls: {
    isViewerExpanded: boolean
    onToggleViewerExpanded: () => void
  }) => ReactNode
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export function FileDetailView({
  file,
  fileSize,
  content,
  readError,
  fallbackMessage,
  onOpenFile,
  onOpenContainingFolder,
  onRevealInTree,
  siblingCount,
  children,
}: FileDetailViewProps) {
  const [isViewerExpanded, setIsViewerExpanded] = useState(false)
  const pathSegments = useMemo(() => file.path.split('/'), [file.path])
  const parentFolderName = useMemo(() => {
    const parentPath = getParentPath(file.path)
    if (!parentPath) return 'Root'
    return parentPath.split('/').at(-1) ?? 'Root'
  }, [file.path])

  return (
    <div className={`${styles.fileDetailShell} ${isViewerExpanded ? styles.fileDetailShellExpanded : ''}`}>
      <section className={styles.fileDetailHero}>
        <div className={styles.fileDetailIconWrap}>
          <div className={styles.fileDetailIcon}>{renderNodeIcon(file)}</div>
        </div>
        <div className={styles.fileDetailCopy}>
          <Text className={styles.fileDetailKicker}>{getFileTypeLabel(file)}</Text>
          <Title2 className={styles.fileDetailTitle}>{file.name}</Title2>
          <Text className={styles.fileDetailPath} title={file.path}>
            {file.path}
          </Text>
        </div>
      </section>

      <section className={styles.fileDetailActions}>
        <Button appearance="primary" icon={<ArrowExportRegular />} onClick={onOpenFile}>
          Open File
        </Button>
        <Button appearance="secondary" icon={<FolderOpenRegular />} onClick={onOpenContainingFolder}>
          Open Containing Folder
        </Button>
        <Button appearance="subtle" icon={<NavigationRegular />} onClick={onRevealInTree}>
          Reveal in Tree
        </Button>
      </section>

      <div className={styles.fileDetailGrid}>
        <section className={styles.fileDetailCard}>
          <Title3 className={styles.fileDetailCardTitle}>File Details</Title3>
          <div className={styles.fileDetailMetaList}>
            <div className={styles.fileDetailMetaItem}>
              <Text className={styles.fileDetailMetaLabel}>Type</Text>
              <Text className={styles.fileDetailMetaValue}>{getFileTypeLabel(file)}</Text>
            </div>
            {typeof file.lastModified === 'number' && (
              <div className={styles.fileDetailMetaItem}>
                <Text className={styles.fileDetailMetaLabel}>Modified</Text>
                <Text className={styles.fileDetailMetaValue}>
                  <CalendarRegular className={styles.fileDetailInlineIcon} />
                  {dateFormatter.format(file.lastModified)}
                </Text>
              </div>
            )}
            {typeof fileSize === 'number' && (
              <div className={styles.fileDetailMetaItem}>
                <Text className={styles.fileDetailMetaLabel}>Size</Text>
                <Text className={styles.fileDetailMetaValue}>{formatBytes(fileSize)}</Text>
              </div>
            )}
            <div className={styles.fileDetailMetaItem}>
              <Text className={styles.fileDetailMetaLabel}>Parent Folder</Text>
              <Text className={styles.fileDetailMetaValue}>{parentFolderName}</Text>
            </div>
            <div className={styles.fileDetailMetaItem}>
              <Text className={styles.fileDetailMetaLabel}>Sibling Items</Text>
              <Text className={styles.fileDetailMetaValue}>{siblingCount}</Text>
            </div>
          </div>
        </section>

        <section className={styles.fileDetailCard}>
          <Title3 className={styles.fileDetailCardTitle}>Location</Title3>
          <div className={styles.fileBreadcrumbs}>
            {pathSegments.map((segment, index) => (
              <div key={`${segment}-${index}`} className={styles.fileBreadcrumb}>
                <Text className={styles.fileBreadcrumbSegment}>{segment}</Text>
                {index < pathSegments.length - 1 && (
                  <Text className={styles.fileBreadcrumbDivider}>/</Text>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {content !== null && (
        <section className={`${styles.fileDetailCard} ${styles.filePreviewCard}`}>
          <Title3 className={styles.fileDetailCardTitle}>Quick Preview</Title3>
          <pre className={styles.filePreviewBody}>{content}</pre>
        </section>
      )}

      {children?.({
        isViewerExpanded,
        onToggleViewerExpanded: () => setIsViewerExpanded((value) => !value),
      })}

      {readError && (
        <section className={`${styles.fileDetailCard} ${styles.filePreviewCard}`}>
          <Title3 className={styles.fileDetailCardTitle}>Preview Status</Title3>
          <Text className={styles.fileDetailError}>{readError}</Text>
        </section>
      )}

      {fallbackMessage && (
        <section className={`${styles.fileDetailCard} ${styles.filePreviewCard}`}>
          <Title3 className={styles.fileDetailCardTitle}>Viewer Status</Title3>
          <Text className={styles.fileDetailNotice}>{fallbackMessage}</Text>
        </section>
      )}
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`

  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unitIndex = 0

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`
}
