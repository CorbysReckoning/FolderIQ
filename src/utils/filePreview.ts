import type { FileNode } from '../types'

const TEXT_PREVIEW_EXTENSIONS = new Set([
  'txt', 'json', 'xml', 'yaml', 'yml', 'log',
  'ts', 'tsx', 'js', 'jsx', 'css', 'html',
])

const IMAGE_PREVIEW_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'])

export function supportsInlinePreview(file: FileNode): boolean {
  const extension = file.extension?.toLowerCase() ?? ''

  return extension === 'pdf'
    || extension === 'csv'
    || IMAGE_PREVIEW_EXTENSIONS.has(extension)
    || TEXT_PREVIEW_EXTENSIONS.has(extension)
}

export function isTextPreviewExtension(extension?: string): boolean {
  return TEXT_PREVIEW_EXTENSIONS.has(extension?.toLowerCase() ?? '')
}

export function isImagePreviewExtension(extension?: string): boolean {
  return IMAGE_PREVIEW_EXTENSIONS.has(extension?.toLowerCase() ?? '')
}
