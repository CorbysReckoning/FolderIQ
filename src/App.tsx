import { useEffect, useRef, useCallback, useState } from 'react'
import {
  FluentProvider,
  webLightTheme,
  webDarkTheme,
  Text,
  Title2,
  Button,
  tokens,
} from '@fluentui/react-components'
import { GlobeRegular } from '@fluentui/react-icons'
import { AppLayout } from './components/Layout/AppLayout'
import { Header } from './components/Header/Header'
import { FileTree } from './components/FileTree/FileTree'
import { ContentViewer } from './components/ContentViewer/ContentViewer'
import { SearchResults } from './components/SearchResults/SearchResults'
import { useAppStore } from './store/useAppStore'
import { isBrowserSupported, pickFolder, readDirectory } from './utils/fileSystem'
import { persistHandle, restoreHandle } from './utils/indexedDB'
import { buildIndex, search } from './utils/search'
import type { SearchResult } from './types'

const SEARCH_DEBOUNCE_MS = 300

function UnsupportedBrowser() {
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 32,
        textAlign: 'center',
        background: tokens.colorNeutralBackground1,
      }}
    >
      <GlobeRegular style={{ fontSize: 56, color: tokens.colorBrandForeground1 }} />
      <Title2>Chrome or Edge Required</Title2>
      <Text style={{ maxWidth: 480, color: tokens.colorNeutralForeground2 }}>
        FolderIQ uses the File System Access API to read your local folder.
        This API is only available in Chrome and Microsoft Edge.
        Please open this app in one of those browsers.
      </Text>
      <Button
        appearance="primary"
        onClick={() => window.open('https://www.microsoft.com/edge', '_blank')}
      >
        Download Microsoft Edge
      </Button>
    </div>
  )
}

function PermissionDeniedBanner({ onOpenFolder, onDismiss }: { onOpenFolder: () => void; onDismiss: () => void }) {
  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>
        Folder access needs your permission again. Re-open the folder to continue browsing your local files.
      </Text>
      <Button size="small" appearance="primary" onClick={() => { onDismiss(); onOpenFolder() }}>
        Re-open Folder
      </Button>
    </div>
  )
}

function FolderReadErrorBanner({ onOpenFolder }: { onOpenFolder: () => void }) {
  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Text size={200} style={{ color: tokens.colorPaletteRedForeground1 }}>
        FolderIQ couldn&apos;t read this folder completely. Try re-opening it, or choose a different local folder.
      </Text>
      <Button size="small" appearance="primary" onClick={onOpenFolder}>
        Open Folder
      </Button>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Text size={200} style={{ color: tokens.colorNeutralForeground3, paddingLeft: 8 }}>
        Reading folder structure...
      </Text>
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 28,
            borderRadius: 4,
            background: tokens.colorNeutralBackground3,
            width: `${60 + (i * 17 % 35)}%`,
            marginLeft: i % 3 === 0 ? 0 : 16,
            animation: 'shimmer 1.5s ease-in-out infinite',
            animationDelay: `${i * 0.1}s`,
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  )
}

function AppInner() {
  const {
    fileTree,
    searchQuery,
    isLoadingFolder,
    setRootHandle,
    setRootName,
    setFileTree,
    selectNode,
    setSearchQuery,
    setSearchResults,
    setIsSearching,
    setIsLoadingFolder,
    reset,
  } = useAppStore()

  const [savedFolderDenied, setSavedFolderDenied] = useState(false)
  const [folderReadError, setFolderReadError] = useState(false)
  const [startupNotice, setStartupNotice] = useState<{ tone: 'info' | 'error'; message: string } | null>(null)

  const searchIndexRef = useRef<Awaited<ReturnType<typeof buildIndex>> | null>(null)
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadFolder = useCallback(async (handle: FileSystemDirectoryHandle) => {
    setIsLoadingFolder(true)
    setSavedFolderDenied(false)
    setFolderReadError(false)

    try {
      const tree = await readDirectory(handle)
      const expandedTree = tree.map((node) =>
        node.kind === 'directory' ? { ...node, isExpanded: true } : node
      )
      setRootHandle(handle)
      setRootName(handle.name)
      setFileTree(expandedTree)
      searchIndexRef.current = await buildIndex(tree)
      setStartupNotice(null)
    } catch (err) {
      console.error('Failed to read folder:', err)
      setFolderReadError(true)
      throw err
    } finally {
      setIsLoadingFolder(false)
    }
  }, [setIsLoadingFolder, setRootHandle, setRootName, setFileTree])

  useEffect(() => {
    restoreHandle().then(async (handle) => {
      if (!handle) return
      try {
        const permission = handle.queryPermission
          ? await handle.queryPermission({ mode: 'read' })
          : 'prompt'

        if (permission === 'granted') {
          await loadFolder(handle)
        } else {
          setSavedFolderDenied(true)
        }
      } catch {
        // silently ignore - user can re-pick
      }
    }).catch(() => null)
  }, [loadFolder])

  const handleOpenFolder = useCallback(async () => {
    try {
      const handle = await pickFolder()
      reset()
      await loadFolder(handle)
      await persistHandle(handle)
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setStartupNotice({
          tone: 'info',
          message: "Folder selection canceled. Choose a local folder whenever you're ready.",
        })
        return
      }
      console.error('Failed to open folder:', err)
      setStartupNotice({
        tone: 'error',
        message: "FolderIQ couldn't read this folder completely. Try re-opening it, or choose a different local folder.",
      })
    }
  }, [loadFolder, reset])

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)

    if (!searchQuery.trim()) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    searchDebounceRef.current = setTimeout(() => {
      if (searchIndexRef.current) {
        const results = search(fileTree, searchIndexRef.current, searchQuery)
        setSearchResults(results)
      }
      setIsSearching(false)
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
    }
  }, [searchQuery, fileTree, setSearchResults, setIsSearching])

  const handleSelectResult = useCallback((result: SearchResult) => {
    if (result.file.kind === 'file') {
      selectNode(result.file)
      setSearchQuery('')
    }
  }, [selectNode, setSearchQuery])

  const showSearchResults = searchQuery.trim().length > 0

  const content = showSearchResults ? (
    <SearchResults onSelectResult={handleSelectResult} />
  ) : (
    <ContentViewer onOpenFolder={handleOpenFolder} startupNotice={startupNotice} />
  )

  return (
    <AppLayout
      header={<Header onOpenFolder={handleOpenFolder} />}
      sidebar={
        isLoadingFolder ? <LoadingSkeleton /> :
        folderReadError ? <FolderReadErrorBanner onOpenFolder={handleOpenFolder} /> :
        savedFolderDenied ? <PermissionDeniedBanner onOpenFolder={handleOpenFolder} onDismiss={() => setSavedFolderDenied(false)} /> :
        <FileTree />
      }
      content={content}
    />
  )
}

function AppWithTheme() {
  const isDarkMode = useAppStore((s) => s.isDarkMode)
  return (
    <FluentProvider theme={isDarkMode ? webDarkTheme : webLightTheme}>
      <AppInner />
    </FluentProvider>
  )
}

function App() {
  if (!isBrowserSupported()) {
    return (
      <FluentProvider theme={webLightTheme}>
        <UnsupportedBrowser />
      </FluentProvider>
    )
  }
  return <AppWithTheme />
}

export default App
