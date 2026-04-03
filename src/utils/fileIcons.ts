import {
  DocumentRegular,
  DocumentPdfRegular,
  FolderRegular,
  OpenFolderRegular,
  ImageRegular,
  TableRegular,
} from '@fluentui/react-icons'
import type { FluentIcon } from '@fluentui/react-icons'

const iconMap: Record<string, FluentIcon> = {
  md: DocumentRegular,
  txt: DocumentRegular,
  pdf: DocumentPdfRegular,
  docx: DocumentRegular,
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

export { FolderRegular, OpenFolderRegular }
