import {
  DocumentRegular,
  DocumentPdfRegular,
  FolderRegular,
  OpenFolderRegular,
  ImageRegular,
  TableRegular,
} from '@fluentui/react-icons'
import type { FluentIcon } from '@fluentui/react-icons'
import { createElement, type ReactElement } from 'react'
import type { FileNode } from '../types'

const iconMap: Record<string, FluentIcon> = {
  md: DocumentRegular,
  txt: DocumentRegular,
  pdf: DocumentPdfRegular,
  docx: DocumentRegular,
  csv: TableRegular,
  xlsx: TableRegular,
  pptx: DocumentRegular,
  png: ImageRegular,
  jpg: ImageRegular,
  jpeg: ImageRegular,
  gif: ImageRegular,
}

export function getFileIcon(extension: string): FluentIcon {
  return iconMap[extension.toLowerCase()] ?? DocumentRegular
}

export function renderNodeIcon(node: FileNode, className?: string): ReactElement {
  if (node.kind === 'directory') {
    return node.isExpanded
      ? createElement(OpenFolderRegular, { className })
      : createElement(FolderRegular, { className })
  }

  const Icon = getFileIcon(node.extension ?? '')
  return createElement(Icon, { className })
}

export { FolderRegular, OpenFolderRegular }
