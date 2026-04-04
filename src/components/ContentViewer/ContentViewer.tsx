import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, Title3, tokens } from '@fluentui/react-components'
import { DocumentRegular } from '@fluentui/react-icons'
import { useAppStore } from '../../store/useAppStore'
import { WelcomeScreen } from './WelcomeScreen'
import { MarkdownRenderer } from './MarkdownRenderer'
import { FolderContextPanel } from './FolderContextPanel'
import { FileDetailView } from './FileDetailView'
import { FilePreviewContent } from './FilePreviewContent'
import { WhatsNewRail } from './WhatsNewRail'
import { supportsInlinePreview } from '../../utils/filePreview'
import { findNodeByPath, getParentPath, getSiblingItems } from '../../utils/fileTree'
import styles from './ContentViewer.module.css'

interface ContentViewerProps {
  onOpenFolder: () => void
  startupNotice?: {
    tone: 'info' | 'error'
    message: string
  } | null
}

const TEXT_CONTENT_EXTENSIONS = new Set([
  'md', 'txt', 'csv', 'json', 'xml', 'yaml', 'yml', 'log',
  'ts', 'tsx', 'js', 'jsx', 'css', 'html',
])

interface LoadState {
  path: string | null
  fileObject: File | null
  content: string | null
  error: string | null
  fileSize: number | null
}

export function ContentViewer({ onOpenFolder, startupNotice }: ContentViewerProps) {
  const rootHandle = useAppStore((s) => s.rootHandle)
  const rootName = useAppStore((s) => s.rootName)
  const fileTree = useAppStore((s) => s.fileTree)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const activeFolderScopePath = useAppStore((s) => s.activeFolderScopePath)
  const selectNode = useAppStore((s) => s.selectNode)
  const [loadState, setLoadState] = useState<LoadState>({
    path: null,
    fileObject: null,
    content: null,
    error: null,
    fileSize: null,
  })
  const isMarkdownFile = selectedFile?.kind === 'file' && selectedFile.extension === 'md'
  const hasSelectedFile = selectedFile?.kind === 'file'
  const isCurrentFileReady = hasSelectedFile && loadState.path === selectedFile.path
  const isCurrentFileLoading = hasSelectedFile && loadState.path !== selectedFile.path
  const currentFileError = isCurrentFileReady
    ? loadState.error
    : null
  const parentFolder = useMemo(() => {
    if (!selectedFile || selectedFile.kind !== 'file') return null
    const parentPath = getParentPath(selectedFile.path)
    if (!parentPath) return null
    const node = findNodeByPath(fileTree, parentPath)
    return node?.kind === 'directory' ? node : null
  }, [fileTree, selectedFile])
  const siblingCount = useMemo(() => {
    if (!selectedFile || selectedFile.kind !== 'file') return 0
    return getSiblingItems(fileTree, selectedFile.path).length
  }, [fileTree, selectedFile])
  const activeWhatsNewFolder = useMemo(() => {
    if (!activeFolderScopePath) return null
    const node = findNodeByPath(fileTree, activeFolderScopePath)
    return node?.kind === 'directory' ? node : null
  }, [activeFolderScopePath, fileTree])
  const rootScopeFolder = useMemo(() => {
    if (!rootHandle || fileTree.length === 0) return null

    return {
      name: rootName || rootHandle.name,
      path: rootName || rootHandle.name,
      kind: 'directory' as const,
      handle: rootHandle,
      children: fileTree,
      isExpanded: true,
    }
  }, [fileTree, rootHandle, rootName])
  const resolvedWhatsNewFolder = activeWhatsNewFolder ?? rootScopeFolder
  const handleOpenContainingFolder = useCallback(() => {
    if (parentFolder) {
      selectNode(parentFolder)
    }
  }, [parentFolder, selectNode])

  const handleRevealInTree = useCallback(() => {
    if (selectedFile) {
      selectNode(selectedFile)
    }
  }, [selectedFile, selectNode])

  const handleOpenFile = useCallback(async () => {
    if (!selectedFile || selectedFile.kind !== 'file') return

    try {
      const file = await (selectedFile.handle as FileSystemFileHandle).getFile()
      const objectUrl = URL.createObjectURL(file)
      window.open(objectUrl, '_blank', 'noopener,noreferrer')
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    } catch {
      // noop: the detail surface already communicates file availability
    }
  }, [selectedFile])

  useEffect(() => {
    if (!selectedFile || selectedFile.kind === 'directory') {
      return
    }

    let cancelled = false

    ;(selectedFile.handle as FileSystemFileHandle).getFile()
      .then(async (file) => {
        if (cancelled) return

        const content = TEXT_CONTENT_EXTENSIONS.has(selectedFile.extension ?? '')
          ? await file.text()
          : null

        if (cancelled) return
        setLoadState({
          path: selectedFile.path,
          fileObject: file,
          content,
          error: null,
          fileSize: file.size,
        })
      })
      .catch(() => {
        if (cancelled) return
        setLoadState({
          path: selectedFile.path,
          fileObject: null,
          content: null,
          error: 'Could not read this file. It may have been moved or deleted.',
          fileSize: null,
        })
      })

    return () => {
      cancelled = true
    }
  }, [selectedFile])

  if (!rootHandle) {
    return (
      <div className={styles.viewer}>
        <WelcomeScreen onOpenFolder={onOpenFolder} notice={startupNotice} />
      </div>
    )
  }

  if (!selectedFile) {
    return (
      <div className={styles.viewer}>
        <div className={styles.folderOverview}>
          <div className={styles.folderOverviewHeader}>
            <Text className={styles.folderOverviewEyebrow}>Workspace</Text>
            <Title3 className={styles.folderOverviewTitle}>{rootName || rootHandle.name}</Title3>
            <Text className={styles.folderOverviewSubtitle}>
              Recent file changes across the current FolderIQ scope. Choose any file from the tree to keep exploring.
            </Text>
          </div>
          <WhatsNewRail folder={resolvedWhatsNewFolder} />
        </div>
      </div>
    )
  }

  if (isCurrentFileLoading) {
    return (
      <div className={`${styles.viewer} ${hasSelectedFile ? styles.viewerWithContext : ''}`}>
        <div className={hasSelectedFile ? styles.viewerMainPane : undefined}>
          <div className={styles.previewUnavailable}>
            <Text>Loading...</Text>
          </div>
        </div>
        {hasSelectedFile && <FolderContextPanel />}
      </div>
    )
  }

  if (isMarkdownFile && currentFileError) {
    return (
      <div className={`${styles.viewer} ${hasSelectedFile ? styles.viewerWithContext : ''}`}>
        <div className={hasSelectedFile ? styles.viewerMainPane : undefined}>
          <div className={styles.previewUnavailable}>
            <Text style={{ color: tokens.colorPaletteRedForeground1 }}>{currentFileError}</Text>
          </div>
        </div>
        {hasSelectedFile && <FolderContextPanel />}
      </div>
    )
  }

  if (isMarkdownFile && isCurrentFileReady && loadState.content !== null) {
    return (
      <div className={`${styles.viewer} ${hasSelectedFile ? styles.viewerWithContext : ''}`}>
        <div className={styles.viewerMainPane}>
          <div className={styles.markdownPage}>
            <WhatsNewRail folder={activeWhatsNewFolder} />
            <MarkdownRenderer content={loadState.content} file={selectedFile} />
          </div>
        </div>
        {hasSelectedFile && <FolderContextPanel />}
      </div>
    )
  }

  if (selectedFile.kind === 'file') {
    return (
      <div className={`${styles.viewer} ${styles.viewerWithContext}`}>
        <div className={styles.viewerMainPane}>
          <FileDetailView
            file={selectedFile}
            fileSize={loadState.fileSize}
            content={null}
            readError={currentFileError}
            fallbackMessage={
              supportsInlinePreview(selectedFile)
                ? null
                : 'Viewer for this file type is coming later. Open file to see the content.'
            }
            onOpenFile={handleOpenFile}
            onOpenContainingFolder={handleOpenContainingFolder}
            onRevealInTree={handleRevealInTree}
            siblingCount={siblingCount}
          >
            {supportsInlinePreview(selectedFile)
              ? ({ isViewerExpanded, onToggleViewerExpanded }: {
                isViewerExpanded: boolean
                onToggleViewerExpanded: () => void
              }) => (
                <FilePreviewContent
                  file={selectedFile}
                  fileObject={loadState.fileObject}
                  textContent={loadState.content}
                  isExpanded={isViewerExpanded}
                  onToggleExpanded={onToggleViewerExpanded}
                />
              )
              : undefined}
          </FileDetailView>
        </div>
        <FolderContextPanel />
      </div>
    )
  }

  if (selectedFile.kind === 'directory') {
    return (
      <div className={styles.viewer}>
        <div className={styles.folderOverview}>
          <div className={styles.folderOverviewHeader}>
            <Text className={styles.folderOverviewEyebrow}>Folder</Text>
            <Title3 className={styles.folderOverviewTitle}>{selectedFile.name}</Title3>
            <Text className={styles.folderOverviewSubtitle} title={selectedFile.path}>
              Browse recent file changes and open anything from this folder.
            </Text>
          </div>
          <WhatsNewRail folder={activeWhatsNewFolder} />
        </div>
      </div>
    )
  }

  return (
    <div className={styles.viewer}>
      <div className={styles.previewUnavailable}>
        <DocumentRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }} />
        <Title3 style={{ color: tokens.colorNeutralForeground2 }}>{selectedFile.name}</Title3>
        <Text style={{ color: tokens.colorNeutralForeground3 }}>
          Select a file to inspect its details.
        </Text>
      </div>
    </div>
  )
}
