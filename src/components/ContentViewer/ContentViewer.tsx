import { useEffect, useState } from 'react'
import { Text, Title3, tokens } from '@fluentui/react-components'
import { DocumentRegular } from '@fluentui/react-icons'
import { useAppStore } from '../../store/useAppStore'
import { WelcomeScreen } from './WelcomeScreen'
import { MarkdownRenderer } from './MarkdownRenderer'
import { readFile } from '../../utils/fileSystem'
import styles from './ContentViewer.module.css'

interface ContentViewerProps {
  onOpenFolder: () => void
}

const RENDERABLE_EXTENSIONS = new Set(['md', 'txt'])

export function ContentViewer({ onOpenFolder }: ContentViewerProps) {
  const rootHandle = useAppStore((s) => s.rootHandle)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedFile || selectedFile.kind === 'directory') {
      setContent(null)
      setError(null)
      return
    }
    if (!RENDERABLE_EXTENSIONS.has(selectedFile.extension ?? '')) {
      setContent(null)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    readFile(selectedFile.handle as FileSystemFileHandle)
      .then((text) => {
        setContent(text)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not read this file. It may have been moved or deleted.')
        setLoading(false)
      })
  }, [selectedFile])

  if (!rootHandle) {
    return (
      <div className={styles.viewer}>
        <WelcomeScreen onOpenFolder={onOpenFolder} />
      </div>
    )
  }

  if (!selectedFile) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <DocumentRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }} />
          <Title3 style={{ color: tokens.colorNeutralForeground2 }}>Select a file</Title3>
          <Text style={{ color: tokens.colorNeutralForeground3 }}>
            Choose a file from the tree to view its contents.
          </Text>
        </div>
      </div>
    )
  }

  if (!RENDERABLE_EXTENSIONS.has(selectedFile.extension ?? '')) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <DocumentRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }} />
          <Title3 style={{ color: tokens.colorNeutralForeground2 }}>{selectedFile.name}</Title3>
          <Text style={{ color: tokens.colorNeutralForeground3 }}>
            Preview not available — open this file in its native app.
          </Text>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <Text>Loading…</Text>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <Text style={{ color: tokens.colorPaletteRedForeground1 }}>{error}</Text>
        </div>
      </div>
    )
  }

  if (content !== null) {
    return (
      <div className={styles.viewer}>
        <MarkdownRenderer content={content} file={selectedFile} />
      </div>
    )
  }

  return null
}
