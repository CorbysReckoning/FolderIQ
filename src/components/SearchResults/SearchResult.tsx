import type { SearchResult as SearchResultType } from '../../types'
import styles from './SearchResults.module.css'

interface SearchResultProps {
  result: SearchResultType
  query: string
  onClick: (result: SearchResultType) => void
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query || !text) return text
  const q = query.toLowerCase()
  const idx = text.toLowerCase().indexOf(q)
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className={styles.highlight}>{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

export function SearchResult({ result, query, onClick }: SearchResultProps) {
  const pathParts = result.file.path.split('/')
  const breadcrumb = pathParts.slice(0, -1).join(' / ')

  return (
    <div
      className={styles.card}
      onClick={() => onClick(result)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(result)}
    >
      <div className={styles.cardTitle}>
        {highlightMatch(result.file.name, query)}
      </div>
      {breadcrumb && (
        <div className={styles.cardPath}>{breadcrumb}</div>
      )}
      {result.snippet && (
        <div className={styles.snippet}>
          {highlightMatch(result.snippet, query)}
        </div>
      )}
    </div>
  )
}
