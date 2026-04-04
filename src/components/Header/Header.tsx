import {
  Button,
  Input,
  Spinner,
  Tooltip,
} from '@fluentui/react-components'
import {
  OpenFolderRegular,
  SearchRegular,
  WeatherMoonRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons'
import { useAppStore } from '../../store/useAppStore'
import styles from './Header.module.css'

interface HeaderProps {
  onOpenFolder: () => void
}

export function Header({ onOpenFolder }: HeaderProps) {
  const rootName = useAppStore((s) => s.rootName)
  const searchQuery = useAppStore((s) => s.searchQuery)
  const setSearchQuery = useAppStore((s) => s.setSearchQuery)
  const isDarkMode = useAppStore((s) => s.isDarkMode)
  const setIsDarkMode = useAppStore((s) => s.setIsDarkMode)
  const rootHandle = useAppStore((s) => s.rootHandle)
  const isSearching = useAppStore((s) => s.isSearching)

  return (
    <header className={styles.header}>
      <div className={styles.title}>
        FolderIQ
        {rootName && (
          <span className={styles.folderName}>/ {rootName}</span>
        )}
      </div>

      <div className={styles.search}>
        <Input
          contentBefore={<SearchRegular />}
          contentAfter={isSearching ? <Spinner size="extra-tiny" /> : undefined}
          placeholder={rootHandle ? 'Search files and content...' : 'Open a folder to search'}
          disabled={!rootHandle}
          value={searchQuery}
          onChange={(_, data) => setSearchQuery(data.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSearchQuery('')
          }}
          style={{ width: '100%' }}
        />
      </div>

      <div className={styles.actions}>
        <Tooltip content={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'} relationship="label">
          <Button
            appearance="subtle"
            icon={isDarkMode ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
            onClick={() => setIsDarkMode(!isDarkMode)}
          />
        </Tooltip>
        <Button
          appearance="primary"
          icon={<OpenFolderRegular />}
          onClick={onOpenFolder}
        >
          Open Folder
        </Button>
      </div>
    </header>
  )
}
