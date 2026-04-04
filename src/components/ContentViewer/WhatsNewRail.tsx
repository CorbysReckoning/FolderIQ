import { Button, Text } from '@fluentui/react-components'
import {
  ChevronDownRegular,
  ChevronRightRegular,
  DismissRegular,
  EyeRegular,
} from '@fluentui/react-icons'
import { useMemo, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import type { FileNode } from '../../types'
import { renderNodeIcon } from '../../utils/fileIcons'
import { getFileTypeLabel } from '../../utils/fileTypes'
import { formatRecentFileLabel, getRecentFilesForFolder } from '../../utils/whatsNew'
import styles from './ContentViewer.module.css'

interface WhatsNewRailProps {
  folder: FileNode | null
}

export function WhatsNewRail({ folder }: WhatsNewRailProps) {
  const selectNode = useAppStore((s) => s.selectNode)
  const [displayState, setDisplayState] = useState<'expanded' | 'collapsed' | 'hidden'>('expanded')

  const recentFiles = useMemo(
    () => getRecentFilesForFolder(folder),
    [folder]
  )

  if (!folder || recentFiles.length === 0) {
    return null
  }

  if (displayState === 'hidden') {
    return (
      <div className={styles.whatsNewShowBar}>
        <Button
          appearance="subtle"
          size="small"
          icon={<EyeRegular />}
          onClick={() => setDisplayState('expanded')}
        >
          Show Recently Updated
        </Button>
      </div>
    )
  }

  if (displayState === 'collapsed') {
    return (
      <section className={`${styles.whatsNewSection} ${styles.whatsNewSectionCollapsed}`}>
        <div className={styles.whatsNewHeader}>
          <div className={styles.whatsNewTitleGroup}>
            <Text className={styles.whatsNewTitle}>Recently Updated</Text>
            <Text className={styles.whatsNewSubtitle}>
              Recently modified files in {folder.name}
            </Text>
          </div>
          <div className={styles.whatsNewActions}>
            <Button
              appearance="subtle"
              size="small"
              icon={<ChevronRightRegular />}
              onClick={() => setDisplayState('expanded')}
            >
              See updates
            </Button>
            <Button
              appearance="subtle"
              size="small"
              icon={<DismissRegular />}
              onClick={() => setDisplayState('hidden')}
            >
              Hide
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.whatsNewSection}>
      <div className={styles.whatsNewHeader}>
        <div className={styles.whatsNewTitleGroup}>
          <Text className={styles.whatsNewTitle}>Recently Updated</Text>
          <Text className={styles.whatsNewSubtitle}>Recently modified files in this folder scope</Text>
        </div>
        <div className={styles.whatsNewActions}>
          <Text className={styles.whatsNewScope} title={folder.path}>
            {folder.name}
          </Text>
          <Button
            appearance="subtle"
            size="small"
            icon={<ChevronDownRegular />}
            onClick={() => setDisplayState('collapsed')}
          >
            Collapse
          </Button>
          <Button
            appearance="subtle"
            size="small"
            icon={<DismissRegular />}
            onClick={() => setDisplayState('hidden')}
          >
            Hide
          </Button>
        </div>
      </div>

      <div className={styles.whatsNewRail}>
        {recentFiles.map((file) => (
          <button
            key={file.path}
            type="button"
            className={styles.whatsNewCard}
            onClick={() => selectNode(file)}
            title={file.name}
          >
            <div className={styles.whatsNewCardIcon}>{renderNodeIcon(file)}</div>
            <div className={styles.whatsNewCardBody}>
              <Text className={styles.whatsNewCardName} title={file.name}>
                {file.name}
              </Text>
              <Text className={styles.whatsNewCardMeta}>
                {formatRecentFileLabel(file.lastModified)}
              </Text>
              <Text className={styles.whatsNewCardHint}>{getFileTypeLabel(file)}</Text>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
