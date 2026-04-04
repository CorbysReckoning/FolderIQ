import { Text } from '@fluentui/react-components'
import { SearchRegular } from '@fluentui/react-icons'
import { tokens } from '@fluentui/react-components'
import { useAppStore } from '../../store/useAppStore'
import { SearchResult } from './SearchResult'
import type { SearchResult as SearchResultType } from '../../types'
import styles from './SearchResults.module.css'

interface SearchResultsProps {
  onSelectResult: (result: SearchResultType) => void
}

export function SearchResults({ onSelectResult }: SearchResultsProps) {
  const searchQuery = useAppStore((s) => s.searchQuery)
  const searchResults = useAppStore((s) => s.searchResults)

  if (searchResults.length === 0) {
    return (
      <div className={styles.emptyState}>
        <SearchRegular style={{ fontSize: 40, color: tokens.colorNeutralForeground3 }} />
        <Text>No results for &ldquo;{searchQuery}&rdquo;</Text>
        <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
          Try a different search term or check the spelling.
        </Text>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for &ldquo;{searchQuery}&rdquo;
      </div>
      <div className={styles.list}>
        {searchResults.map((result, i) => (
          <SearchResult
            key={`${result.file.path}-${i}`}
            result={result}
            query={searchQuery}
            onClick={onSelectResult}
          />
        ))}
      </div>
    </div>
  )
}
