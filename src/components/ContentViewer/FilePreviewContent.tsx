import { Button, Text, Title3 } from '@fluentui/react-components'
import { FullScreenMaximizeRegular, FullScreenMinimizeRegular } from '@fluentui/react-icons'
import { useEffect, useMemo } from 'react'
import type { FileNode } from '../../types'
import { getFileTypeLabel } from '../../utils/fileTypes'
import { isImagePreviewExtension, isTextPreviewExtension } from '../../utils/filePreview'
import styles from './ContentViewer.module.css'

interface FilePreviewContentProps {
  file: FileNode
  fileObject: File | null
  textContent: string | null
  isExpanded: boolean
  onToggleExpanded: () => void
}

const CSV_PREVIEW_LIMIT = 100
const CSV_CELL_LIMIT = 200

export function FilePreviewContent({
  file,
  fileObject,
  textContent,
  isExpanded,
  onToggleExpanded,
}: FilePreviewContentProps) {
  const extension = file.extension?.toLowerCase() ?? ''

  if (extension === 'pdf' && fileObject) {
    return (
      <PdfPreview
        fileObject={fileObject}
        isExpanded={isExpanded}
        onToggleExpanded={onToggleExpanded}
      />
    )
  }

  if (isImagePreviewExtension(extension) && fileObject) {
    return (
      <ImagePreview
        file={file}
        fileObject={fileObject}
        isExpanded={isExpanded}
        onToggleExpanded={onToggleExpanded}
      />
    )
  }

  if (extension === 'csv' && textContent !== null) {
    return (
      <CsvPreview
        content={textContent}
        isExpanded={isExpanded}
        onToggleExpanded={onToggleExpanded}
      />
    )
  }

  if (isTextPreviewExtension(extension) && textContent !== null) {
    return (
      <TextPreview
        file={file}
        content={textContent}
        isExpanded={isExpanded}
        onToggleExpanded={onToggleExpanded}
      />
    )
  }

  return null
}

function PdfPreview({
  fileObject,
  isExpanded,
  onToggleExpanded,
}: {
  fileObject: File
  isExpanded: boolean
  onToggleExpanded: () => void
}) {
  const objectUrl = useObjectUrl(fileObject)

  if (!objectUrl) return null

  return (
    <section className={`${styles.fileDetailCard} ${styles.fileViewerCard}`}>
      <div className={styles.fileViewerHeader}>
        <div className={styles.fileViewerHeaderText}>
          <Title3 className={styles.fileDetailCardTitle}>PDF Viewer</Title3>
          <Text className={styles.fileViewerHint}>Inline browser preview</Text>
        </div>
        <Button
          appearance="subtle"
          size="small"
          icon={isExpanded ? <FullScreenMinimizeRegular /> : <FullScreenMaximizeRegular />}
          onClick={onToggleExpanded}
        >
          {isExpanded ? 'Minimize' : 'Maximize'}
        </Button>
      </div>
      <div className={styles.pdfFrameWrap}>
        <iframe
          className={styles.pdfFrame}
          src={objectUrl}
          title={fileObject.name}
        />
      </div>
    </section>
  )
}

function ImagePreview({
  file,
  fileObject,
  isExpanded,
  onToggleExpanded,
}: {
  file: FileNode
  fileObject: File
  isExpanded: boolean
  onToggleExpanded: () => void
}) {
  const objectUrl = useObjectUrl(fileObject)

  if (!objectUrl) return null

  return (
    <section className={`${styles.fileDetailCard} ${styles.fileViewerCard}`}>
      <div className={styles.fileViewerHeader}>
        <div className={styles.fileViewerHeaderText}>
          <Title3 className={styles.fileDetailCardTitle}>Image Preview</Title3>
          <Text className={styles.fileViewerHint}>{getFileTypeLabel(file)}</Text>
        </div>
        <Button
          appearance="subtle"
          size="small"
          icon={isExpanded ? <FullScreenMinimizeRegular /> : <FullScreenMaximizeRegular />}
          onClick={onToggleExpanded}
        >
          {isExpanded ? 'Minimize' : 'Maximize'}
        </Button>
      </div>
      <div className={styles.imagePreviewStage}>
        <img className={styles.imagePreview} src={objectUrl} alt={file.name} />
      </div>
    </section>
  )
}

function TextPreview({
  file,
  content,
  isExpanded,
  onToggleExpanded,
}: {
  file: FileNode
  content: string
  isExpanded: boolean
  onToggleExpanded: () => void
}) {
  return (
    <section className={`${styles.fileDetailCard} ${styles.fileViewerCard}`}>
      <div className={styles.fileViewerHeader}>
        <div className={styles.fileViewerHeaderText}>
          <Title3 className={styles.fileDetailCardTitle}>Text Viewer</Title3>
          <Text className={styles.fileViewerHint}>{getFileTypeLabel(file)}</Text>
        </div>
        <Button
          appearance="subtle"
          size="small"
          icon={isExpanded ? <FullScreenMinimizeRegular /> : <FullScreenMaximizeRegular />}
          onClick={onToggleExpanded}
        >
          {isExpanded ? 'Minimize' : 'Maximize'}
        </Button>
      </div>
      <pre className={styles.fileCodePreview}>{content}</pre>
    </section>
  )
}

function CsvPreview({
  content,
  isExpanded,
  onToggleExpanded,
}: {
  content: string
  isExpanded: boolean
  onToggleExpanded: () => void
}) {
  const { rows, isTruncated } = useMemo(() => {
    const parsed = parseCsv(content)
    return {
      rows: parsed.slice(0, CSV_PREVIEW_LIMIT),
      isTruncated: parsed.length > CSV_PREVIEW_LIMIT,
    }
  }, [content])

  if (rows.length === 0) {
    return (
      <section className={`${styles.fileDetailCard} ${styles.fileViewerCard}`}>
        <div className={styles.fileViewerHeader}>
          <div className={styles.fileViewerHeaderText}>
            <Title3 className={styles.fileDetailCardTitle}>CSV Preview</Title3>
            <Text className={styles.fileViewerHint}>No rows available to preview.</Text>
          </div>
          <Button
            appearance="subtle"
            size="small"
            icon={isExpanded ? <FullScreenMinimizeRegular /> : <FullScreenMaximizeRegular />}
            onClick={onToggleExpanded}
          >
            {isExpanded ? 'Minimize' : 'Maximize'}
          </Button>
        </div>
      </section>
    )
  }

  const header = rows[0]
  const bodyRows = rows.slice(1)

  return (
    <section className={`${styles.fileDetailCard} ${styles.fileViewerCard}`}>
      <div className={styles.fileViewerHeader}>
        <div className={styles.fileViewerHeaderText}>
          <Title3 className={styles.fileDetailCardTitle}>CSV Preview</Title3>
          <Text className={styles.fileViewerHint}>
            {isTruncated ? `Showing first ${CSV_PREVIEW_LIMIT} rows` : `${rows.length} rows`}
          </Text>
        </div>
        <Button
          appearance="subtle"
          size="small"
          icon={isExpanded ? <FullScreenMinimizeRegular /> : <FullScreenMaximizeRegular />}
          onClick={onToggleExpanded}
        >
          {isExpanded ? 'Minimize' : 'Maximize'}
        </Button>
      </div>
      <div className={styles.csvTableWrap}>
        <table className={styles.csvTable}>
          <thead>
            <tr>
              {header.map((cell, index) => (
                <th key={`header-${index}`}>{truncateCell(cell)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`}>
                {header.map((_, columnIndex) => (
                  <td key={`cell-${rowIndex}-${columnIndex}`} title={row[columnIndex] ?? ''}>
                    {truncateCell(row[columnIndex] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function useObjectUrl(fileObject: File | null): string | null {
  const objectUrl = useMemo(
    () => (fileObject ? URL.createObjectURL(fileObject) : null),
    [fileObject]
  )

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  return objectUrl
}

function parseCsv(content: string): string[][] {
  const rows: string[][] = []
  let currentRow: string[] = []
  let currentCell = ''
  let inQuotes = false

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index]
    const nextChar = content[index + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"'
        index += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      currentRow.push(currentCell)
      currentCell = ''
      continue
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1
      }
      currentRow.push(currentCell)
      rows.push(currentRow)
      currentRow = []
      currentCell = ''
      continue
    }

    currentCell += char
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell)
    rows.push(currentRow)
  }

  return rows.filter((row) => row.some((cell) => cell.length > 0))
}

function truncateCell(value: string): string {
  return value.length > CSV_CELL_LIMIT ? `${value.slice(0, CSV_CELL_LIMIT - 1)}…` : value
}
