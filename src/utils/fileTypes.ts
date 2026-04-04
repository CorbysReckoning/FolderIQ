import type { FileNode } from '../types'

export type FileGroupKey =
  | 'folders'
  | 'markdown'
  | 'documents'
  | 'spreadsheets'
  | 'slides'
  | 'images'
  | 'other'

export const FILE_GROUP_ORDER: FileGroupKey[] = [
  'folders',
  'markdown',
  'documents',
  'spreadsheets',
  'slides',
  'images',
  'other',
]

const GROUP_LABELS: Record<FileGroupKey, string> = {
  folders: 'Folders',
  markdown: 'Markdown',
  documents: 'Documents',
  spreadsheets: 'Spreadsheets',
  slides: 'Slides',
  images: 'Images',
  other: 'Other',
}

const DOCUMENT_EXTENSIONS = new Set(['txt', 'pdf', 'doc', 'docx'])
const SPREADSHEET_EXTENSIONS = new Set(['xls', 'xlsx', 'csv'])
const SLIDE_EXTENSIONS = new Set(['ppt', 'pptx', 'key'])
const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'])

export function getFileGroup(node: FileNode): FileGroupKey {
  if (node.kind === 'directory') return 'folders'

  const extension = node.extension?.toLowerCase() ?? ''

  if (extension === 'md') return 'markdown'
  if (DOCUMENT_EXTENSIONS.has(extension)) return 'documents'
  if (SPREADSHEET_EXTENSIONS.has(extension)) return 'spreadsheets'
  if (SLIDE_EXTENSIONS.has(extension)) return 'slides'
  if (IMAGE_EXTENSIONS.has(extension)) return 'images'

  return 'other'
}

export function getFileGroupLabel(group: FileGroupKey): string {
  return GROUP_LABELS[group]
}

export function getFileTypeLabel(node: FileNode): string {
  if (node.kind === 'directory') return 'Folder'

  const extension = node.extension?.toLowerCase() ?? ''

  switch (extension) {
    case 'md':
      return 'Markdown'
    case 'txt':
      return 'Text'
    case 'pdf':
      return 'PDF'
    case 'doc':
    case 'docx':
      return 'Document'
    case 'xls':
    case 'xlsx':
      return 'Spreadsheet'
    case 'csv':
      return 'CSV'
    case 'ppt':
    case 'pptx':
      return 'Slides'
    case 'key':
      return 'Keynote'
    case 'jpg':
    case 'jpeg':
      return 'JPEG'
    case 'png':
      return 'PNG'
    case 'gif':
      return 'GIF'
    case 'webp':
      return 'WebP'
    case 'svg':
      return 'SVG'
    default:
      return extension ? extension.toUpperCase() : 'File'
  }
}
