# FolderIQ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build FolderIQ — a fully client-side browser app that reads a local folder via the File System Access API and renders it as a beautiful, searchable Knowledge Base UI.

**Architecture:** Vite + React + TypeScript SPA. A Zustand store holds all app state. File System Access API reads the local filesystem; IndexedDB persists the directory handle between sessions. The file tree is always virtualized with @tanstack/react-virtual. An in-memory search index is built at folder load time from all .md/.txt file contents.

**Tech Stack:** Vite, React 18, TypeScript, Fluent UI v9 (@fluentui/react-components + @fluentui/react-icons), react-markdown, remark-gfm, rehype-highlight, highlight.js, Zustand, @tanstack/react-virtual, Vitest, @testing-library/react, jsdom

---

## File Map

```
src/
  types/
    index.ts                    # FileNode, SearchResult, AppState, SearchIndex interfaces
  store/
    useAppStore.ts              # Zustand store: all state + actions
  utils/
    fileSystem.ts               # isBrowserSupported, pickFolder, readDirectory, readFile
    indexedDB.ts                # persistHandle, restoreHandle, clearHandle
    search.ts                   # buildIndex, search, getSnippet, SearchIndex type
    markdown.ts                 # calculateReadTime, slugify
    fileIcons.ts                # getFileIcon(extension) → FluentIcon
  components/
    Layout/
      AppLayout.tsx             # Three-panel shell
      AppLayout.module.css
    Header/
      Header.tsx                # App title, search input, Open Folder button, dark mode toggle
      Header.module.css
    FileTree/
      FileTree.tsx              # Flattens tree to visible rows, virtualizes with react-virtual
      FileTreeNode.tsx          # Single row: indent + icon + name + file count
      FileTree.module.css
    ContentViewer/
      ContentViewer.tsx         # Switches between WelcomeScreen / MarkdownRenderer / PreviewUnavailable
      MarkdownRenderer.tsx      # react-markdown with all plugins + custom components
      WelcomeScreen.tsx         # Onboarding / empty state
      ContentViewer.module.css
    SearchResults/
      SearchResults.tsx         # Results list or empty state
      SearchResult.tsx          # Single result card
      SearchResults.module.css
  App.tsx                       # Root: browser check → FluentProvider → AppLayout
  main.tsx                      # ReactDOM.createRoot
  index.css                     # Global resets only
  test/
    setup.ts                    # @testing-library/jest-dom import
tests/
  utils/
    markdown.test.ts
    search.test.ts
    fileIcons.test.ts
    fileSystem.test.ts
```

---

## Task 1: Scaffold Project + Install Dependencies + Configure Tests

**Files:**
- Modify: `vite.config.ts`
- Modify: `tsconfig.json`
- Modify: `package.json`
- Create: `src/test/setup.ts`
- Create: `src/index.css`

- [ ] **Step 1: Scaffold Vite project**

From inside `C:\Users\CorbyDixon\Development\FolderIQ`, run:

```bash
npm create vite@latest . -- --template react-ts
```

When prompted about the non-empty directory, select **"Ignore files and continue"**. This will scaffold a React + TypeScript project without overwriting README.md.

- [ ] **Step 2: Install app dependencies**

```bash
npm install @fluentui/react-components @fluentui/react-icons
npm install react-markdown remark-gfm rehype-highlight highlight.js
npm install zustand @tanstack/react-virtual
npm install -D @types/node
```

- [ ] **Step 3: Install test dependencies**

```bash
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

- [ ] **Step 4: Update vite.config.ts to add test config**

Replace the entire file:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

- [ ] **Step 5: Create test setup file**

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 6: Add test scripts to package.json**

Open `package.json` and add to the `scripts` object:

```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 7: Replace src/index.css with global reset only**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  height: 100%;
  width: 100%;
}

body {
  overflow: hidden;
}
```

- [ ] **Step 8: Verify the dev server starts**

```bash
npm run dev
```

Expected: Vite dev server starts, browser opens to localhost:5173, default React page renders. Stop the server (Ctrl+C).

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TS project with all dependencies"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create src/types/index.ts**

```ts
export interface FileNode {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  extension?: string;
  handle: FileSystemFileHandle | FileSystemDirectoryHandle;
  children?: FileNode[];
  fileCount?: number;
  isExpanded?: boolean;
}

export interface SearchResult {
  file: FileNode;
  matchType: 'name' | 'content';
  snippet?: string;
  matchIndex?: number;
}

export interface AppState {
  rootHandle: FileSystemDirectoryHandle | null;
  rootName: string;
  fileTree: FileNode[];
  selectedFile: FileNode | null;
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;
  isLoadingFolder: boolean;
  isDarkMode: boolean;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript interfaces"
```

---

## Task 3: Zustand Store

**Files:**
- Create: `src/store/useAppStore.ts`

- [ ] **Step 1: Create src/store/useAppStore.ts**

```ts
import { create } from 'zustand'
import type { FileNode, SearchResult } from '../types'

interface AppStore {
  rootHandle: FileSystemDirectoryHandle | null
  rootName: string
  fileTree: FileNode[]
  selectedFile: FileNode | null
  searchQuery: string
  searchResults: SearchResult[]
  isSearching: boolean
  isLoadingFolder: boolean
  isDarkMode: boolean

  setRootHandle: (handle: FileSystemDirectoryHandle | null) => void
  setRootName: (name: string) => void
  setFileTree: (tree: FileNode[]) => void
  setSelectedFile: (file: FileNode | null) => void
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
  setSelectedFile: (file) => set({ selectedFile: file }),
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/store/useAppStore.ts
git commit -m "feat: add Zustand store"
```

---

## Task 4: markdown.ts Utilities (TDD)

**Files:**
- Create: `src/utils/markdown.ts`
- Create: `tests/utils/markdown.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/utils/markdown.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { calculateReadTime, slugify } from '../../src/utils/markdown'

describe('calculateReadTime', () => {
  it('returns 1 for empty content', () => {
    expect(calculateReadTime('')).toBe(1)
  })

  it('returns 1 for content with fewer than 200 words', () => {
    const content = Array(100).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(1)
  })

  it('returns 1 for exactly 200 words', () => {
    const content = Array(200).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(1)
  })

  it('returns 2 for 201 words', () => {
    const content = Array(201).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(2)
  })

  it('returns 5 for 1000 words', () => {
    const content = Array(1000).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(5)
  })
})

describe('slugify', () => {
  it('lowercases text', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(slugify('Hello, World!')).toBe('hello-world')
  })

  it('collapses multiple spaces to single hyphen', () => {
    expect(slugify('hello   world')).toBe('hello-world')
  })

  it('handles headings with code backticks', () => {
    expect(slugify('Using `useState` hook')).toBe('using-usestate-hook')
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm run test:run -- tests/utils/markdown.test.ts
```

Expected: FAIL — "Cannot find module '../../src/utils/markdown'"

- [ ] **Step 3: Implement src/utils/markdown.ts**

```ts
export function calculateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`[^`]*`/g, (match) => match.replace(/`/g, ''))
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test:run -- tests/utils/markdown.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/markdown.ts tests/utils/markdown.test.ts
git commit -m "feat: add markdown utilities (calculateReadTime, slugify)"
```

---

## Task 5: fileIcons.ts (TDD)

**Files:**
- Create: `src/utils/fileIcons.ts`
- Create: `tests/utils/fileIcons.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/utils/fileIcons.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { getFileIcon } from '../../src/utils/fileIcons'

describe('getFileIcon', () => {
  it('returns an icon component for .md files', () => {
    expect(getFileIcon('md')).toBeDefined()
  })

  it('returns an icon component for .pdf files', () => {
    expect(getFileIcon('pdf')).toBeDefined()
  })

  it('returns an icon component for image extensions', () => {
    expect(getFileIcon('png')).toBeDefined()
    expect(getFileIcon('jpg')).toBeDefined()
    expect(getFileIcon('jpeg')).toBeDefined()
    expect(getFileIcon('gif')).toBeDefined()
  })

  it('returns an icon for unknown extensions (fallback)', () => {
    expect(getFileIcon('xyz')).toBeDefined()
  })

  it('is case-insensitive', () => {
    expect(getFileIcon('MD')).toEqual(getFileIcon('md'))
  })

  it('returns same icon for jpg and jpeg', () => {
    expect(getFileIcon('jpg')).toEqual(getFileIcon('jpeg'))
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm run test:run -- tests/utils/fileIcons.test.ts
```

Expected: FAIL — "Cannot find module"

- [ ] **Step 3: Implement src/utils/fileIcons.ts**

```ts
import {
  DocumentTextRegular,
  DocumentRegular,
  DocumentPdfRegular,
  FolderRegular,
  FolderOpenRegular,
  ImageRegular,
  TableRegular,
  PresentationRegular,
} from '@fluentui/react-icons'
import type { FluentIcon } from '@fluentui/react-icons'

const iconMap: Record<string, FluentIcon> = {
  md: DocumentTextRegular,
  txt: DocumentRegular,
  pdf: DocumentPdfRegular,
  docx: DocumentRegular,
  xlsx: TableRegular,
  pptx: PresentationRegular,
  png: ImageRegular,
  jpg: ImageRegular,
  jpeg: ImageRegular,
  gif: ImageRegular,
}

export function getFileIcon(extension: string): FluentIcon {
  return iconMap[extension.toLowerCase()] ?? DocumentRegular
}

export { FolderRegular, FolderOpenRegular }
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test:run -- tests/utils/fileIcons.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/fileIcons.ts tests/utils/fileIcons.test.ts
git commit -m "feat: add fileIcons utility"
```

---

## Task 6: fileSystem.ts Utilities (TDD)

**Files:**
- Create: `src/utils/fileSystem.ts`
- Create: `tests/utils/fileSystem.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/utils/fileSystem.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest'
import { isBrowserSupported, readFile, sortNodes } from '../../src/utils/fileSystem'
import type { FileNode } from '../../src/types'

describe('isBrowserSupported', () => {
  it('returns true when showDirectoryPicker is present', () => {
    vi.stubGlobal('window', { showDirectoryPicker: vi.fn() })
    expect(isBrowserSupported()).toBe(true)
  })

  it('returns false when showDirectoryPicker is absent', () => {
    vi.stubGlobal('window', {})
    expect(isBrowserSupported()).toBe(false)
  })
})

describe('sortNodes', () => {
  it('puts directories before files', () => {
    const nodes: FileNode[] = [
      { name: 'readme.md', path: 'readme.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
      { name: 'docs', path: 'docs', kind: 'directory', handle: {} as FileSystemDirectoryHandle },
    ]
    const sorted = sortNodes(nodes)
    expect(sorted[0].kind).toBe('directory')
    expect(sorted[1].kind).toBe('file')
  })

  it('sorts alphabetically within each group', () => {
    const nodes: FileNode[] = [
      { name: 'zebra.md', path: 'zebra.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
      { name: 'apple.md', path: 'apple.md', kind: 'file', extension: 'md', handle: {} as FileSystemFileHandle },
    ]
    const sorted = sortNodes(nodes)
    expect(sorted[0].name).toBe('apple.md')
    expect(sorted[1].name).toBe('zebra.md')
  })
})

describe('readFile', () => {
  it('reads text content from a file handle', async () => {
    const mockHandle = {
      getFile: vi.fn().mockResolvedValue({
        text: vi.fn().mockResolvedValue('hello world'),
      }),
    } as unknown as FileSystemFileHandle

    const content = await readFile(mockHandle)
    expect(content).toBe('hello world')
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm run test:run -- tests/utils/fileSystem.test.ts
```

Expected: FAIL — "Cannot find module"

- [ ] **Step 3: Implement src/utils/fileSystem.ts**

```ts
import type { FileNode } from '../types'

const ALLOWED_EXTENSIONS = new Set([
  'md', 'txt', 'pdf', 'docx', 'xlsx', 'pptx',
  'png', 'jpg', 'jpeg', 'gif',
])

export function isBrowserSupported(): boolean {
  return 'showDirectoryPicker' in window
}

export async function pickFolder(): Promise<FileSystemDirectoryHandle> {
  return window.showDirectoryPicker({ mode: 'read' })
}

export async function readFile(handle: FileSystemFileHandle): Promise<string> {
  const file = await handle.getFile()
  return file.text()
}

export async function readDirectory(
  handle: FileSystemDirectoryHandle,
  basePath = ''
): Promise<FileNode[]> {
  const nodes: FileNode[] = []

  for await (const [name, entry] of handle.entries()) {
    const path = basePath ? `${basePath}/${name}` : name

    if (entry.kind === 'directory') {
      const children = await readDirectory(
        entry as FileSystemDirectoryHandle,
        path
      )
      const fileCount = countFiles(children)
      nodes.push({
        name,
        path,
        kind: 'directory',
        handle: entry,
        children,
        fileCount,
        isExpanded: false,
      })
    } else {
      const extension = getExtension(name)
      if (!ALLOWED_EXTENSIONS.has(extension)) continue
      nodes.push({
        name,
        path,
        kind: 'file',
        extension,
        handle: entry as FileSystemFileHandle,
      })
    }
  }

  return sortNodes(nodes)
}

export function sortNodes(nodes: FileNode[]): FileNode[] {
  return [...nodes].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1
    return a.name.localeCompare(b.name)
  })
}

function getExtension(name: string): string {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ''
}

function countFiles(nodes: FileNode[]): number {
  return nodes.reduce((count, node) => {
    if (node.kind === 'file') return count + 1
    return count + (node.fileCount ?? 0)
  }, 0)
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test:run -- tests/utils/fileSystem.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/fileSystem.ts tests/utils/fileSystem.test.ts
git commit -m "feat: add fileSystem utilities"
```

---

## Task 7: indexedDB.ts (Handle Persistence)

**Files:**
- Create: `src/utils/indexedDB.ts`

No unit tests for this module — it wraps browser IndexedDB which is not available in jsdom. It will be exercised via integration testing when the full app runs.

- [ ] **Step 1: Create src/utils/indexedDB.ts**

```ts
const DB_NAME = 'folderiq'
const DB_VERSION = 1
const STORE_NAME = 'handles'
const HANDLE_KEY = 'rootHandle'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function persistHandle(
  handle: FileSystemDirectoryHandle
): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.put(handle, HANDLE_KEY)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function restoreHandle(): Promise<FileSystemDirectoryHandle | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(HANDLE_KEY)
    req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle) ?? null)
    req.onerror = () => reject(req.error)
  })
}

export async function clearHandle(): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.delete(HANDLE_KEY)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/utils/indexedDB.ts
git commit -m "feat: add IndexedDB handle persistence utilities"
```

---

## Task 8: search.ts (TDD)

**Files:**
- Create: `src/utils/search.ts`
- Create: `tests/utils/search.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/utils/search.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { getSnippet, queryIndex, search } from '../../src/utils/search'
import type { SearchIndex } from '../../src/utils/search'
import type { FileNode } from '../../src/types'

function mockFile(name: string, extension = 'md', path = name): FileNode {
  return {
    name,
    path,
    kind: 'file',
    extension,
    handle: {} as FileSystemFileHandle,
  }
}

function mockDir(name: string, children: FileNode[] = []): FileNode {
  return {
    name,
    path: name,
    kind: 'directory',
    handle: {} as FileSystemDirectoryHandle,
    children,
  }
}

describe('getSnippet', () => {
  it('returns text around the match', () => {
    const content = 'The quick brown fox jumps over the lazy dog'
    const matchIndex = content.indexOf('fox')
    const snippet = getSnippet(content, matchIndex, 3, 10)
    expect(snippet).toContain('fox')
  })

  it('adds leading ellipsis when start is truncated', () => {
    const content = 'a'.repeat(100) + 'match' + 'b'.repeat(100)
    const matchIndex = content.indexOf('match')
    const snippet = getSnippet(content, matchIndex, 5, 10)
    expect(snippet).toMatch(/^…/)
  })

  it('adds trailing ellipsis when end is truncated', () => {
    const content = 'match' + 'b'.repeat(100)
    const matchIndex = 0
    const snippet = getSnippet(content, matchIndex, 5, 10)
    expect(snippet).toMatch(/…$/)
  })

  it('normalizes newlines to spaces', () => {
    const content = 'line one\nline two\nmatch\nline four'
    const matchIndex = content.indexOf('match')
    const snippet = getSnippet(content, matchIndex, 5, 20)
    expect(snippet).not.toContain('\n')
  })
})

describe('queryIndex', () => {
  const index: SearchIndex = {
    entries: [
      {
        file: mockFile('readme.md', 'md', 'readme.md'),
        content: 'This is the readme file with important project info',
      },
      {
        file: mockFile('guide.md', 'md', 'docs/guide.md'),
        content: 'A step by step guide to getting started with the project',
      },
    ],
  }

  it('returns empty array for empty query', () => {
    expect(queryIndex(index, '')).toHaveLength(0)
  })

  it('returns empty array for whitespace-only query', () => {
    expect(queryIndex(index, '   ')).toHaveLength(0)
  })

  it('matches content case-insensitively', () => {
    const results = queryIndex(index, 'README')
    expect(results).toHaveLength(1)
    expect(results[0].matchType).toBe('content')
    expect(results[0].file.name).toBe('readme.md')
  })

  it('returns snippet for content match', () => {
    const results = queryIndex(index, 'step by step')
    expect(results[0].snippet).toBeDefined()
    expect(results[0].snippet).toContain('step by step')
  })

  it('returns no results for unmatched query', () => {
    expect(queryIndex(index, 'zzznomatch')).toHaveLength(0)
  })
})

describe('search', () => {
  const tree: FileNode[] = [
    mockDir('docs', [
      mockFile('architecture.md', 'md', 'docs/architecture.md'),
    ]),
    mockFile('readme.md', 'md', 'readme.md'),
  ]

  const index: SearchIndex = {
    entries: [
      { file: tree[0].children![0], content: 'System architecture overview' },
      { file: tree[1], content: 'Project readme introduction' },
    ],
  }

  it('matches file names', () => {
    const results = search(tree, index, 'readme')
    expect(results.some((r) => r.file.name === 'readme.md')).toBe(true)
  })

  it('matches folder names', () => {
    const results = search(tree, index, 'docs')
    expect(results.some((r) => r.file.name === 'docs')).toBe(true)
  })

  it('does not duplicate a file matched by both name and content', () => {
    const results = search(tree, index, 'readme')
    const readmeMatches = results.filter((r) => r.file.name === 'readme.md')
    expect(readmeMatches).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm run test:run -- tests/utils/search.test.ts
```

Expected: FAIL — "Cannot find module"

- [ ] **Step 3: Implement src/utils/search.ts**

```ts
import type { FileNode, SearchResult } from '../types'

export interface SearchIndex {
  entries: SearchIndexEntry[]
}

export interface SearchIndexEntry {
  file: FileNode
  content: string
}

export async function buildIndex(tree: FileNode[]): Promise<SearchIndex> {
  const entries: SearchIndexEntry[] = []
  await collectEntries(tree, entries)
  return { entries }
}

async function collectEntries(
  nodes: FileNode[],
  entries: SearchIndexEntry[]
): Promise<void> {
  for (const node of nodes) {
    if (node.kind === 'directory' && node.children) {
      await collectEntries(node.children, entries)
    } else if (
      node.kind === 'file' &&
      (node.extension === 'md' || node.extension === 'txt')
    ) {
      try {
        const file = await (node.handle as FileSystemFileHandle).getFile()
        const content = await file.text()
        entries.push({ file: node, content })
      } catch {
        // skip unreadable files silently
      }
    }
  }
}

export function queryIndex(index: SearchIndex, query: string): SearchResult[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  const results: SearchResult[] = []

  for (const entry of index.entries) {
    const contentLower = entry.content.toLowerCase()
    const matchIndex = contentLower.indexOf(q)
    if (matchIndex !== -1) {
      results.push({
        file: entry.file,
        matchType: 'content',
        snippet: getSnippet(entry.content, matchIndex, q.length),
        matchIndex,
      })
    }
  }

  return results
}

export function search(
  tree: FileNode[],
  index: SearchIndex,
  query: string
): SearchResult[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  const results: SearchResult[] = []
  const seen = new Set<string>()

  collectNameMatches(tree, q, results, seen)

  for (const entry of index.entries) {
    if (seen.has(entry.file.path)) continue
    const contentLower = entry.content.toLowerCase()
    const matchIndex = contentLower.indexOf(q)
    if (matchIndex !== -1) {
      results.push({
        file: entry.file,
        matchType: 'content',
        snippet: getSnippet(entry.content, matchIndex, q.length),
        matchIndex,
      })
      seen.add(entry.file.path)
    }
  }

  return results
}

function collectNameMatches(
  nodes: FileNode[],
  query: string,
  results: SearchResult[],
  seen: Set<string>
): void {
  for (const node of nodes) {
    if (node.name.toLowerCase().includes(query)) {
      results.push({ file: node, matchType: 'name' })
      seen.add(node.path)
    }
    if (node.kind === 'directory' && node.children) {
      collectNameMatches(node.children, query, results, seen)
    }
  }
}

export function getSnippet(
  content: string,
  matchIndex: number,
  matchLength: number,
  contextChars = 80
): string {
  const start = Math.max(0, matchIndex - contextChars)
  const end = Math.min(content.length, matchIndex + matchLength + contextChars)
  let snippet = content.slice(start, end).replace(/\n+/g, ' ')
  if (start > 0) snippet = '…' + snippet
  if (end < content.length) snippet = snippet + '…'
  return snippet
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test:run -- tests/utils/search.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/search.ts tests/utils/search.test.ts
git commit -m "feat: add search utilities (buildIndex, search, getSnippet)"
```

---

## Task 9: AppLayout (Three-Panel Shell)

**Files:**
- Create: `src/components/Layout/AppLayout.tsx`
- Create: `src/components/Layout/AppLayout.module.css`

- [ ] **Step 1: Create AppLayout.module.css**

```css
.root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 280px;
  min-width: 200px;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid var(--colorNeutralStroke2);
  background-color: var(--colorNeutralBackground2);
}

.content {
  flex: 1;
  overflow-y: auto;
  background-color: var(--colorNeutralBackground1);
}

/* Thin styled scrollbar for sidebar */
.sidebar::-webkit-scrollbar,
.content::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track,
.content::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb,
.content::-webkit-scrollbar-thumb {
  background-color: var(--colorBrandBackground2);
  border-radius: 3px;
}
```

- [ ] **Step 2: Create AppLayout.tsx**

```tsx
import { ReactNode } from 'react'
import styles from './AppLayout.module.css'

interface AppLayoutProps {
  header: ReactNode
  sidebar: ReactNode
  content: ReactNode
}

export function AppLayout({ header, sidebar, content }: AppLayoutProps) {
  return (
    <div className={styles.root}>
      <div>{header}</div>
      <div className={styles.body}>
        <aside className={styles.sidebar}>{sidebar}</aside>
        <main className={styles.content}>{content}</main>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update App.tsx to render AppLayout with placeholders**

Replace the entire contents of `src/App.tsx`:

```tsx
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'

function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<div style={{ padding: '12px 16px', borderBottom: '1px solid #eee' }}>Header</div>}
        sidebar={<div style={{ padding: 16 }}>Sidebar</div>}
        content={<div style={{ padding: 32 }}>Content</div>}
      />
    </FluentProvider>
  )
}

export default App
```

- [ ] **Step 4: Start dev server and verify three-panel layout renders**

```bash
npm run dev
```

Expected: Browser shows a header bar, a narrow left sidebar, and a wide right content area. Stop server.

- [ ] **Step 5: Commit**

```bash
git add src/components/Layout/ src/App.tsx
git commit -m "feat: add AppLayout three-panel shell"
```

---

## Task 10: Header Component

**Files:**
- Create: `src/components/Header/Header.tsx`
- Create: `src/components/Header/Header.module.css`

- [ ] **Step 1: Create Header.module.css**

```css
.header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  height: 48px;
  background-color: var(--colorNeutralBackground1);
  border-bottom: 1px solid var(--colorNeutralStroke2);
  position: sticky;
  top: 0;
  z-index: 100;
  flex-shrink: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: var(--colorBrandForeground1);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}

.folderName {
  font-weight: 400;
  color: var(--colorNeutralForeground3);
  font-size: 13px;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search {
  flex: 1;
  max-width: 480px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
```

- [ ] **Step 2: Create Header.tsx**

```tsx
import {
  Button,
  Input,
  Tooltip,
} from '@fluentui/react-components'
import {
  FolderOpenRegular,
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
          placeholder={rootHandle ? 'Search files and content…' : 'Open a folder to search'}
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
          icon={<FolderOpenRegular />}
          onClick={onOpenFolder}
        >
          Open Folder
        </Button>
      </div>
    </header>
  )
}
```

- [ ] **Step 3: Wire Header into App.tsx**

```tsx
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'
import { Header } from './components/Header/Header'

function App() {
  const handleOpenFolder = () => {
    console.log('open folder clicked')
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<Header onOpenFolder={handleOpenFolder} />}
        sidebar={<div style={{ padding: 16 }}>Sidebar</div>}
        content={<div style={{ padding: 32 }}>Content</div>}
      />
    </FluentProvider>
  )
}

export default App
```

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Expected: Header renders with "FolderIQ" title, search input (disabled), dark mode toggle button, and "Open Folder" primary button. Stop server.

- [ ] **Step 5: Commit**

```bash
git add src/components/Header/ src/App.tsx
git commit -m "feat: add Header component with search and open folder button"
```

---

## Task 11: FileTree + FileTreeNode (Virtualized)

**Files:**
- Create: `src/components/FileTree/FileTree.tsx`
- Create: `src/components/FileTree/FileTreeNode.tsx`
- Create: `src/components/FileTree/FileTree.module.css`

The tree is flattened to a visible-nodes array (respecting `isExpanded`), then virtualized with `@tanstack/react-virtual`.

- [ ] **Step 1: Create FileTree.module.css**

```css
.container {
  height: 100%;
  overflow-y: auto;
  padding: 8px 0;
  user-select: none;
}

.container::-webkit-scrollbar {
  width: 6px;
}
.container::-webkit-scrollbar-thumb {
  background-color: var(--colorBrandBackground2);
  border-radius: 3px;
}

.virtualList {
  position: relative;
  width: 100%;
}

.row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  cursor: pointer;
  border-radius: 4px;
  min-height: 30px;
  transition: background-color 150ms ease;
  color: var(--colorNeutralForeground1);
  font-size: 13px;
}

.row:hover {
  background-color: var(--colorNeutralBackground1Hover);
}

.rowSelected {
  background-color: var(--colorBrandBackground2);
  border-left: 3px solid var(--colorBrandForeground1);
  color: var(--colorBrandForeground1);
}

.rowSelected:hover {
  background-color: var(--colorBrandBackground2Hover);
}

.icon {
  flex-shrink: 0;
  color: var(--colorNeutralForeground2);
  font-size: 16px;
}

.name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fileCount {
  font-size: 11px;
  color: var(--colorNeutralForeground3);
  flex-shrink: 0;
}

.chevron {
  flex-shrink: 0;
  transition: transform 150ms ease;
  color: var(--colorNeutralForeground3);
}

.chevronExpanded {
  transform: rotate(90deg);
}

.emptyState {
  padding: 24px 16px;
  color: var(--colorNeutralForeground3);
  font-size: 13px;
  text-align: center;
}
```

- [ ] **Step 2: Create FileTreeNode.tsx**

```tsx
import { memo } from 'react'
import { Text } from '@fluentui/react-components'
import { ChevronRightRegular, FolderRegular, FolderOpenRegular } from '@fluentui/react-icons'
import { getFileIcon } from '../../utils/fileIcons'
import type { FileNode } from '../../types'
import styles from './FileTree.module.css'

interface FileTreeNodeProps {
  node: FileNode
  depth: number
  isSelected: boolean
  onSelect: (node: FileNode) => void
  onToggle: (path: string) => void
  style: React.CSSProperties
}

export const FileTreeNode = memo(function FileTreeNode({
  node,
  depth,
  isSelected,
  onSelect,
  onToggle,
  style,
}: FileTreeNodeProps) {
  const isDirectory = node.kind === 'directory'
  const Icon = isDirectory
    ? node.isExpanded
      ? FolderOpenRegular
      : FolderRegular
    : getFileIcon(node.extension ?? '')

  const handleClick = () => {
    if (isDirectory) {
      onToggle(node.path)
    } else {
      onSelect(node)
    }
  }

  return (
    <div
      style={{ ...style, paddingLeft: depth * 16 + 8 }}
      className={`${styles.row} ${isSelected ? styles.rowSelected : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-selected={isSelected}
    >
      {isDirectory && (
        <ChevronRightRegular
          className={`${styles.chevron} ${node.isExpanded ? styles.chevronExpanded : ''}`}
        />
      )}
      {!isDirectory && <span style={{ width: 16 }} />}
      <Icon className={styles.icon} />
      <Text className={styles.name} title={node.name}>{node.name}</Text>
      {isDirectory && node.fileCount !== undefined && (
        <Text className={styles.fileCount}>{node.fileCount}</Text>
      )}
    </div>
  )
})
```

- [ ] **Step 3: Create FileTree.tsx**

```tsx
import { useRef, useMemo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Text } from '@fluentui/react-components'
import { FileTreeNode } from './FileTreeNode'
import { useAppStore } from '../../store/useAppStore'
import type { FileNode } from '../../types'
import styles from './FileTree.module.css'

interface FlatNode {
  node: FileNode
  depth: number
}

function flattenTree(nodes: FileNode[], depth = 0): FlatNode[] {
  const result: FlatNode[] = []
  for (const node of nodes) {
    result.push({ node, depth })
    if (node.kind === 'directory' && node.isExpanded && node.children) {
      result.push(...flattenTree(node.children, depth + 1))
    }
  }
  return result
}

export function FileTree() {
  const fileTree = useAppStore((s) => s.fileTree)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const setSelectedFile = useAppStore((s) => s.setSelectedFile)
  const toggleNodeExpanded = useAppStore((s) => s.toggleNodeExpanded)

  const flatNodes = useMemo(() => flattenTree(fileTree), [fileTree])

  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: flatNodes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 30,
    overscan: 10,
  })

  if (fileTree.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Text>No files to display</Text>
      </div>
    )
  }

  return (
    <div ref={parentRef} className={styles.container}>
      <div
        className={styles.virtualList}
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const { node, depth } = flatNodes[virtualItem.index]
          return (
            <FileTreeNode
              key={node.path}
              node={node}
              depth={depth}
              isSelected={selectedFile?.path === node.path}
              onSelect={setSelectedFile}
              onToggle={toggleNodeExpanded}
              style={{
                position: 'absolute',
                top: virtualItem.start,
                left: 0,
                width: '100%',
                height: virtualItem.size,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Wire FileTree into App.tsx**

```tsx
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'
import { Header } from './components/Header/Header'
import { FileTree } from './components/FileTree/FileTree'

function App() {
  const handleOpenFolder = () => {
    console.log('open folder clicked')
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<Header onOpenFolder={handleOpenFolder} />}
        sidebar={<FileTree />}
        content={<div style={{ padding: 32 }}>Content</div>}
      />
    </FluentProvider>
  )
}

export default App
```

- [ ] **Step 5: Verify in browser**

```bash
npm run dev
```

Expected: Left panel is empty (no folder loaded yet). No console errors. Stop server.

- [ ] **Step 6: Commit**

```bash
git add src/components/FileTree/
git commit -m "feat: add virtualized FileTree and FileTreeNode components"
```

---

## Task 12: WelcomeScreen

**Files:**
- Create: `src/components/ContentViewer/WelcomeScreen.tsx`

- [ ] **Step 1: Create WelcomeScreen.tsx**

```tsx
import {
  Button,
  Text,
  Title1,
  Title3,
  Badge,
} from '@fluentui/react-components'
import {
  FolderOpenRegular,
  BookOpenRegular,
  SearchRegular,
  CloudSyncRegular,
  EdgeLogoRegular,
} from '@fluentui/react-icons'
import { tokens } from '@fluentui/react-components'

interface WelcomeScreenProps {
  onOpenFolder: () => void
}

const steps = [
  {
    icon: <CloudSyncRegular style={{ fontSize: 20 }} />,
    text: 'Sync your Teams/SharePoint folder via the OneDrive desktop app',
  },
  {
    icon: <FolderOpenRegular style={{ fontSize: 20 }} />,
    text: 'Click "Open Folder" above and select your synced Teams folder',
  },
  {
    icon: <BookOpenRegular style={{ fontSize: 20 }} />,
    text: 'Browse your team\'s knowledge base in the file tree',
  },
  {
    icon: <SearchRegular style={{ fontSize: 20 }} />,
    text: 'Search across all files and content instantly',
  },
]

export function WelcomeScreen({ onOpenFolder }: WelcomeScreenProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        padding: '48px 32px',
        maxWidth: 560,
        margin: '0 auto',
        gap: 32,
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <BookOpenRegular style={{ fontSize: 56, color: tokens.colorBrandForeground1 }} />
        <Title1>FolderIQ</Title1>
        <Text size={400} style={{ color: tokens.colorNeutralForeground2 }}>
          Your team's knowledge, beautifully organized.
        </Text>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          width: '100%',
          textAlign: 'left',
        }}
      >
        <Title3>Getting started</Title3>
        {steps.map((step, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 8,
              background: tokens.colorNeutralBackground2,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: tokens.colorBrandBackground2,
                color: tokens.colorBrandForeground1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              {i + 1}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {step.icon}
              <Text>{step.text}</Text>
            </div>
          </div>
        ))}
      </div>

      <Button
        appearance="primary"
        size="large"
        icon={<FolderOpenRegular />}
        onClick={onOpenFolder}
      >
        Open Folder
      </Button>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: tokens.colorNeutralForeground3,
        }}
      >
        <EdgeLogoRegular />
        <Text size={200}>
          Requires Chrome or Microsoft Edge (File System Access API)
        </Text>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ContentViewer/WelcomeScreen.tsx
git commit -m "feat: add WelcomeScreen onboarding component"
```

---

## Task 13: MarkdownRenderer

**Files:**
- Create: `src/components/ContentViewer/MarkdownRenderer.tsx`
- Create: `src/components/ContentViewer/ContentViewer.module.css`

- [ ] **Step 1: Create ContentViewer.module.css**

```css
.viewer {
  height: 100%;
  overflow-y: auto;
  padding: 0;
}

.viewer::-webkit-scrollbar {
  width: 6px;
}
.viewer::-webkit-scrollbar-thumb {
  background-color: var(--colorBrandBackground2);
  border-radius: 3px;
}

.articleWrapper {
  max-width: 780px;
  margin: 0 auto;
  padding: 40px 48px;
}

.meta {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--colorNeutralStroke2);
  color: var(--colorNeutralForeground3);
  font-size: 13px;
  flex-wrap: wrap;
}

.metaItem {
  display: flex;
  align-items: center;
  gap: 4px;
}

.breadcrumb {
  padding: 12px 48px;
  max-width: 780px;
  margin: 0 auto;
  font-size: 13px;
  color: var(--colorNeutralForeground3);
  border-bottom: 1px solid var(--colorNeutralStroke2);
}

/* Markdown typography */
.markdown {
  color: var(--colorNeutralForeground1);
  line-height: 1.75;
  font-size: 15px;
}

.markdown h1 { font-size: 2em; margin: 0.5em 0 0.75em; font-weight: 700; color: var(--colorNeutralForeground1); }
.markdown h2 { font-size: 1.5em; margin: 1.5em 0 0.75em; font-weight: 600; border-bottom: 1px solid var(--colorNeutralStroke2); padding-bottom: 0.3em; }
.markdown h3 { font-size: 1.25em; margin: 1.25em 0 0.5em; font-weight: 600; }
.markdown h4, .markdown h5, .markdown h6 { margin: 1em 0 0.5em; font-weight: 600; }

.markdown p { margin: 0 0 1em; }

.markdown a {
  color: var(--colorBrandForeground1);
  text-decoration: none;
}
.markdown a:hover { text-decoration: underline; }

.markdown code {
  background: var(--colorNeutralBackground3);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.875em;
  font-family: 'Cascadia Code', 'Consolas', monospace;
}

.markdown pre {
  background: #0d1117;
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
  margin: 1.25em 0;
}

.markdown pre code {
  background: transparent;
  padding: 0;
  font-size: 0.875em;
  color: inherit;
}

.markdown blockquote {
  border-left: 4px solid var(--colorBrandForeground1);
  margin: 1em 0;
  padding: 8px 16px;
  background: var(--colorNeutralBackground2);
  border-radius: 0 4px 4px 0;
  color: var(--colorNeutralForeground2);
}

.markdown table {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
  font-size: 14px;
}

.markdown th {
  background: var(--colorNeutralBackground2);
  border: 1px solid var(--colorNeutralStroke2);
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
}

.markdown td {
  border: 1px solid var(--colorNeutralStroke2);
  padding: 8px 12px;
}

.markdown tr:nth-child(even) td {
  background: var(--colorNeutralBackground2);
}

.markdown ul, .markdown ol {
  padding-left: 1.75em;
  margin: 0.75em 0;
}

.markdown li { margin: 0.25em 0; }

.markdown img {
  max-width: 100%;
  border-radius: 6px;
  margin: 0.5em 0;
}

.markdown input[type='checkbox'] {
  margin-right: 6px;
}

/* Heading anchor hover */
.headingAnchor {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
}
.headingAnchor:hover::after {
  content: ' #';
  color: var(--colorBrandForeground1);
  font-size: 0.75em;
  opacity: 0.7;
}

.previewUnavailable {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 64px 32px;
  color: var(--colorNeutralForeground3);
  text-align: center;
}
```

- [ ] **Step 2: Create MarkdownRenderer.tsx**

```tsx
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import { Text } from '@fluentui/react-components'
import { ClockRegular, CalendarRegular } from '@fluentui/react-icons'
import { tokens } from '@fluentui/react-components'
import { calculateReadTime, slugify } from '../../utils/markdown'
import type { FileNode } from '../../types'
import styles from './ContentViewer.module.css'
import { useEffect, useState, type ComponentProps } from 'react'

interface MarkdownRendererProps {
  content: string
  file: FileNode
}

export function MarkdownRenderer({ content, file }: MarkdownRendererProps) {
  const [lastModified, setLastModified] = useState<string | null>(null)
  const readTime = calculateReadTime(content)

  useEffect(() => {
    if (file.kind === 'file') {
      (file.handle as FileSystemFileHandle).getFile().then((f) => {
        setLastModified(
          new Date(f.lastModified).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        )
      }).catch(() => null)
    }
  }, [file])

  const headingComponent = (level: 1 | 2 | 3 | 4 | 5 | 6) => {
    const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    return function Heading({ children, ...props }: ComponentProps<typeof Tag>) {
      const text = typeof children === 'string' ? children : String(children)
      const id = slugify(text)
      const handleClick = () => {
        const url = `${window.location.href.split('#')[0]}#${id}`
        navigator.clipboard.writeText(url).catch(() => null)
      }
      return (
        <Tag id={id} {...props}>
          <a className={styles.headingAnchor} onClick={handleClick} href={`#${id}`}>
            {children}
          </a>
        </Tag>
      )
    }
  }

  return (
    <div className={styles.articleWrapper}>
      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <ClockRegular />
          {readTime} min read
        </span>
        {lastModified && (
          <span className={styles.metaItem}>
            <CalendarRegular />
            {lastModified}
          </span>
        )}
      </div>

      <div className={styles.markdown}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            h1: headingComponent(1),
            h2: headingComponent(2),
            h3: headingComponent(3),
            h4: headingComponent(4),
            h5: headingComponent(5),
            h6: headingComponent(6),
            a: ({ href, children, ...props }) => (
              <a
                href={href}
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                {...props}
              >
                {children}
              </a>
            ),
            img: ({ src, alt, ...props }) => (
              <img src={src} alt={alt} style={{ maxWidth: '100%' }} {...props} />
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ContentViewer/MarkdownRenderer.tsx src/components/ContentViewer/ContentViewer.module.css
git commit -m "feat: add MarkdownRenderer with GFM, syntax highlighting, and heading anchors"
```

---

## Task 14: ContentViewer

**Files:**
- Create: `src/components/ContentViewer/ContentViewer.tsx`

- [ ] **Step 1: Create ContentViewer.tsx**

```tsx
import { Text, Title3 } from '@fluentui/react-components'
import { DocumentRegular } from '@fluentui/react-icons'
import { tokens } from '@fluentui/react-components'
import { useAppStore } from '../../store/useAppStore'
import { WelcomeScreen } from './WelcomeScreen'
import { MarkdownRenderer } from './MarkdownRenderer'
import styles from './ContentViewer.module.css'
import { useEffect, useState } from 'react'
import { readFile } from '../../utils/fileSystem'

interface ContentViewerProps {
  onOpenFolder: () => void
}

const RENDERABLE_EXTENSIONS = new Set(['md', 'txt'])

export function ContentViewer({ onOpenFolder }: ContentViewerProps) {
  const rootHandle = useAppStore((s) => s.rootHandle)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedFile || selectedFile.kind === 'directory') {
      setContent(null)
      setError(null)
      return
    }
    if (!RENDERABLE_EXTENSIONS.has(selectedFile.extension ?? '')) {
      setContent(null)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    readFile(selectedFile.handle as FileSystemFileHandle)
      .then((text) => {
        setContent(text)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not read this file. It may have been moved or deleted.')
        setLoading(false)
      })
  }, [selectedFile])

  if (!rootHandle) {
    return (
      <div className={styles.viewer}>
        <WelcomeScreen onOpenFolder={onOpenFolder} />
      </div>
    )
  }

  if (!selectedFile) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <DocumentRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }} />
          <Title3 style={{ color: tokens.colorNeutralForeground2 }}>Select a file</Title3>
          <Text style={{ color: tokens.colorNeutralForeground3 }}>
            Choose a file from the tree to view its contents.
          </Text>
        </div>
      </div>
    )
  }

  if (!RENDERABLE_EXTENSIONS.has(selectedFile.extension ?? '')) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <DocumentRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }} />
          <Title3 style={{ color: tokens.colorNeutralForeground2 }}>{selectedFile.name}</Title3>
          <Text style={{ color: tokens.colorNeutralForeground3 }}>
            Preview not available — open this file in its native app.
          </Text>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <Text>Loading…</Text>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.viewer}>
        <div className={styles.previewUnavailable}>
          <Text style={{ color: tokens.colorPaletteRedForeground1 }}>{error}</Text>
        </div>
      </div>
    )
  }

  if (content !== null) {
    return (
      <div className={styles.viewer}>
        <MarkdownRenderer content={content} file={selectedFile} />
      </div>
    )
  }

  return null
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ContentViewer/ContentViewer.tsx
git commit -m "feat: add ContentViewer orchestrating welcome, markdown, and preview-unavailable states"
```

---

## Task 15: SearchResults + SearchResult

**Files:**
- Create: `src/components/SearchResults/SearchResults.tsx`
- Create: `src/components/SearchResults/SearchResult.tsx`
- Create: `src/components/SearchResults/SearchResults.module.css`

- [ ] **Step 1: Create SearchResults.module.css**

```css
.container {
  padding: 16px;
  max-width: 780px;
  margin: 0 auto;
}

.heading {
  margin-bottom: 16px;
  color: var(--colorNeutralForeground2);
  font-size: 13px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card {
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--colorNeutralBackground2);
  border: 1px solid var(--colorNeutralStroke2);
  cursor: pointer;
  transition: box-shadow 150ms ease, background-color 150ms ease;
}

.card:hover {
  background: var(--colorNeutralBackground2Hover);
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.cardTitle {
  font-weight: 600;
  font-size: 14px;
  color: var(--colorNeutralForeground1);
  margin-bottom: 2px;
}

.cardPath {
  font-size: 12px;
  color: var(--colorNeutralForeground3);
  margin-bottom: 6px;
}

.snippet {
  font-size: 13px;
  color: var(--colorNeutralForeground2);
  line-height: 1.5;
}

.highlight {
  background: var(--colorPaletteYellowBackground2);
  color: var(--colorNeutralForeground1);
  border-radius: 2px;
  padding: 0 2px;
  font-weight: 600;
}

.emptyState {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 64px 32px;
  color: var(--colorNeutralForeground3);
  text-align: center;
}
```

- [ ] **Step 2: Create SearchResult.tsx**

```tsx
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
```

- [ ] **Step 3: Create SearchResults.tsx**

```tsx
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
        <Text>No results for "{searchQuery}"</Text>
        <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
          Try a different search term or check the spelling.
        </Text>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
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
```

- [ ] **Step 4: Commit**

```bash
git add src/components/SearchResults/
git commit -m "feat: add SearchResults and SearchResult components"
```

---

## Task 16: Wire Everything in App.tsx + Browser Compatibility Check

**Files:**
- Modify: `src/App.tsx`

This is the integration task. App.tsx becomes the orchestrator for folder loading, search, and routing between views.

- [ ] **Step 1: Replace src/App.tsx with the full wired implementation**

```tsx
import { useEffect, useRef, useCallback } from 'react'
import {
  FluentProvider,
  webLightTheme,
  webDarkTheme,
  Text,
  Title2,
  Button,
} from '@fluentui/react-components'
import { EdgeLogoRegular } from '@fluentui/react-icons'
import { tokens } from '@fluentui/react-components'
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
      <EdgeLogoRegular style={{ fontSize: 56, color: tokens.colorBrandForeground1 }} />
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

function AppInner() {
  const {
    fileTree,
    searchQuery,
    isDarkMode,
    isLoadingFolder,
    setRootHandle,
    setRootName,
    setFileTree,
    setSelectedFile,
    setSearchQuery,
    setSearchResults,
    setIsSearching,
    setIsLoadingFolder,
    reset,
  } = useAppStore()

  const searchIndexRef = useRef<Awaited<ReturnType<typeof buildIndex>> | null>(null)
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restore persisted handle on load
  useEffect(() => {
    restoreHandle().then(async (handle) => {
      if (!handle) return
      try {
        const permission = await handle.requestPermission({ mode: 'read' })
        if (permission === 'granted') {
          await loadFolder(handle)
        }
      } catch {
        // silently ignore — user can re-pick
      }
    }).catch(() => null)
  }, [])

  const loadFolder = useCallback(async (handle: FileSystemDirectoryHandle) => {
    setIsLoadingFolder(true)
    setRootHandle(handle)
    setRootName(handle.name)

    try {
      const tree = await readDirectory(handle)
      // Expand root level by default
      const expandedTree = tree.map((node) =>
        node.kind === 'directory' ? { ...node, isExpanded: true } : node
      )
      setFileTree(expandedTree)
      searchIndexRef.current = await buildIndex(tree)
    } catch (err) {
      console.error('Failed to read folder:', err)
    } finally {
      setIsLoadingFolder(false)
    }
  }, [setIsLoadingFolder, setRootHandle, setRootName, setFileTree])

  const handleOpenFolder = useCallback(async () => {
    if (!isBrowserSupported()) return
    try {
      const handle = await pickFolder()
      await persistHandle(handle)
      reset()
      await loadFolder(handle)
    } catch (err: unknown) {
      // User cancelled the picker — not an error
      if (err instanceof Error && err.name === 'AbortError') return
      console.error('Failed to open folder:', err)
    }
  }, [loadFolder, reset])

  // Debounced search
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
      setSelectedFile(result.file)
      setSearchQuery('')
    }
  }, [setSelectedFile, setSearchQuery])

  const showSearchResults = searchQuery.trim().length > 0

  const content = showSearchResults ? (
    <SearchResults onSelectResult={handleSelectResult} />
  ) : (
    <ContentViewer onOpenFolder={handleOpenFolder} />
  )

  return (
    <AppLayout
      header={<Header onOpenFolder={handleOpenFolder} />}
      sidebar={
        isLoadingFolder ? (
          <LoadingSkeleton />
        ) : (
          <FileTree />
        )
      }
      content={content}
    />
  )
}

function LoadingSkeleton() {
  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Text size={200} style={{ color: tokens.colorNeutralForeground3, paddingLeft: 8 }}>
        Reading folder structure…
      </Text>
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 28,
            borderRadius: 4,
            background: tokens.colorNeutralBackground3,
            width: `${60 + Math.random() * 35}%`,
            marginLeft: i % 3 === 0 ? 0 : 16,
            animation: 'shimmer 1.5s ease-in-out infinite',
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  )
}

function App() {
  if (!isBrowserSupported()) {
    return <UnsupportedBrowser />
  }

  const isDarkMode = useAppStore((s) => s.isDarkMode)

  return (
    <FluentProvider theme={isDarkMode ? webDarkTheme : webLightTheme}>
      <AppInner />
    </FluentProvider>
  )
}

export default App
```

- [ ] **Step 2: Add shimmer keyframe to src/index.css**

Open `src/index.css` and append:

```css
@keyframes shimmer {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}
```

- [ ] **Step 3: Run the dev server and test with a real folder**

```bash
npm run dev
```

Manual test:
1. Open `http://localhost:5173` in Chrome or Edge
2. The welcome screen should appear in the content panel
3. Click "Open Folder" and select a folder with `.md` files
4. The file tree should populate in the left panel
5. Clicking a `.md` file should render it in the right panel with read time shown
6. Typing in the search box should show search results
7. Pressing Escape in the search box should clear results
8. Refreshing the page should restore the folder (browser prompts for re-permission)

Fix any console errors before proceeding.

- [ ] **Step 4: Run all tests to confirm nothing broke**

```bash
npm run test:run
```

Expected: All utility tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/index.css
git commit -m "feat: wire all components together in App.tsx with folder loading, search, and persistence"
```

---

## Task 17: Polish — Dark Mode, Transitions, Error States

**Files:**
- Modify: `src/App.tsx` (error handling already included in Task 16)
- Modify: `src/components/FileTree/FileTree.module.css`

The dark mode toggle already works via the `FluentProvider` theme swap in Task 16. This task covers verifying and hardening the polish details.

- [ ] **Step 1: Verify dark mode toggle**

In the running app, click the moon/sun icon in the header. Expected: entire app switches between light and dark theme seamlessly. Fluent UI tokens handle all color changes automatically.

- [ ] **Step 2: Verify folder expand/collapse animation**

The CSS transition is already in `FileTree.module.css` via `.chevronExpanded`. Click a folder in the tree. Expected: chevron rotates 90° in 150ms.

- [ ] **Step 3: Verify all error states**

Test the following manually:

| Scenario | How to trigger | Expected behavior |
|---|---|---|
| Unsupported browser | Open in Firefox | Full-screen "Chrome or Edge Required" message |
| User cancels folder picker | Click "Open Folder", then cancel | Nothing happens, app stays on welcome screen |
| Permission denied | (Difficult to force) | If `requestPermission` returns 'denied', folder silently not loaded |
| File read error | (Would require mocking) | Content panel shows error text, app does not crash |

- [ ] **Step 4: Verify search empty state**

Type a nonsense query like "zzznomatch". Expected: empty state renders with the search term displayed.

- [ ] **Step 5: Run final tests**

```bash
npm run test:run
```

Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: verify and harden polish — dark mode, transitions, error states"
```

---

## Task 18: Build Verification + Deployment Prep

**Files:**
- No new files

- [ ] **Step 1: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No TypeScript errors. If there are errors, fix them before proceeding.

- [ ] **Step 2: Run all tests**

```bash
npm run test:run
```

Expected: All tests PASS.

- [ ] **Step 3: Build the production bundle**

```bash
npm run build
```

Expected: Build completes with no errors. Output in `dist/`.

- [ ] **Step 4: Preview the production build locally**

```bash
npm run preview
```

Open the preview URL in Chrome/Edge. Verify the app loads and the folder picker works. Stop the server.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: FolderIQ v1.0 — complete knowledge base UI app"
```

---

## Self-Review Notes

**Spec coverage check:**
- Three-panel layout ✓ (AppLayout)
- File System Access API ✓ (fileSystem.ts)
- IndexedDB persistence ✓ (indexedDB.ts)
- File type filtering ✓ (ALLOWED_EXTENSIONS in fileSystem.ts)
- Sort folders-first, alphabetical ✓ (sortNodes)
- Virtualized file tree ✓ (FileTree + react-virtual)
- File count per folder ✓ (fileCount on FileNode, rendered in FileTreeNode)
- .md/.txt content viewer ✓ (ContentViewer + MarkdownRenderer)
- "Preview not available" for other types ✓ (ContentViewer)
- GFM markdown ✓ (remark-gfm)
- Syntax highlighting ✓ (rehype-highlight, github-dark theme)
- Clickable heading anchors ✓ (MarkdownRenderer custom components)
- Read time ✓ (calculateReadTime shown in MarkdownRenderer)
- Last modified date ✓ (MarkdownRenderer useEffect)
- Debounced search ✓ (300ms in App.tsx)
- Search file names + content ✓ (search() in search.ts)
- Result snippets with highlight ✓ (SearchResult + highlightMatch)
- Escape clears search ✓ (Header onKeyDown)
- Welcome/onboarding screen ✓ (WelcomeScreen)
- Browser compatibility message ✓ (UnsupportedBrowser in App.tsx)
- Dark mode ✓ (FluentProvider theme swap, system preference default)
- Fluent UI tokens for all styling ✓ (CSS custom properties throughout)
- Skeleton shimmer on load ✓ (LoadingSkeleton in App.tsx)
- React.memo on FileTreeNode ✓ (memo() wrapper)
- Vercel deployment ✓ (static dist/, no config needed)
