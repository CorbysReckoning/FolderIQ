import { create } from 'zustand'
import type { FileNode, SearchResult } from '../types'
import { getParentPath, revealNode } from '../utils/fileTree'

interface AppStore {
  rootHandle: FileSystemDirectoryHandle | null
  rootName: string
  fileTree: FileNode[]
  selectedFile: FileNode | null
  activeFolderScopePath: string | null
  searchQuery: string
  searchResults: SearchResult[]
  isSearching: boolean
  isLoadingFolder: boolean
  isDarkMode: boolean

  setRootHandle: (handle: FileSystemDirectoryHandle | null) => void
  setRootName: (name: string) => void
  setFileTree: (tree: FileNode[]) => void
  setSelectedFile: (file: FileNode | null) => void
  selectNode: (node: FileNode) => void
  setSearchQuery: (query: string) => void
  setSearchResults: (results: SearchResult[]) => void
  setIsSearching: (searching: boolean) => void
  setIsLoadingFolder: (loading: boolean) => void
  setIsDarkMode: (dark: boolean) => void
  toggleNodeExpanded: (path: string) => void
  reset: () => void
}

const initialState = {
  rootHandle: null,
  rootName: '',
  fileTree: [],
  selectedFile: null,
  activeFolderScopePath: null,
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  isLoadingFolder: false,
  isDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
}

export const useAppStore = create<AppStore>((set) => ({
  ...initialState,

  setRootHandle: (handle) => set({ rootHandle: handle }),
  setRootName: (name) => set({ rootName: name }),
  setFileTree: (tree) => set({ fileTree: tree }),
  setSelectedFile: (file) =>
    set((state) => ({
      selectedFile: file,
      activeFolderScopePath: resolveFolderScopePath(file, state.activeFolderScopePath),
    })),
  selectNode: (node) =>
    set((state) => ({
      selectedFile: node,
      activeFolderScopePath: resolveFolderScopePath(node, state.activeFolderScopePath),
      fileTree: revealNode(state.fileTree, node.path),
    })),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setIsSearching: (searching) => set({ isSearching: searching }),
  setIsLoadingFolder: (loading) => set({ isLoadingFolder: loading }),
  setIsDarkMode: (dark) => set({ isDarkMode: dark }),

  toggleNodeExpanded: (path) =>
    set((state) => ({
      fileTree: toggleExpanded(state.fileTree, path),
    })),

  reset: () => set(initialState),
}))

function toggleExpanded(nodes: FileNode[], path: string): FileNode[] {
  return nodes.map((node) => {
    if (node.path === path) {
      return { ...node, isExpanded: !node.isExpanded }
    }
    if (node.children) {
      return { ...node, children: toggleExpanded(node.children, path) }
    }
    return node
  })
}

function resolveFolderScopePath(
  node: FileNode | null,
  currentScopePath: string | null
): string | null {
  if (!node) return currentScopePath
  if (node.kind === 'directory') return node.path

  if (currentScopePath && isWithinScope(node.path, currentScopePath)) {
    return currentScopePath
  }

  return getParentPath(node.path)
}

function isWithinScope(path: string, scopePath: string): boolean {
  return path === scopePath || path.startsWith(`${scopePath}/`)
}
