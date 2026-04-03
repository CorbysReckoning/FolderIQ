# FolderIQ — Design Spec

**Date:** 2026-04-03  
**Status:** Approved

---

## Overview

FolderIQ is a fully client-side browser app that turns a locally synced OneDrive/Teams/SharePoint folder into a beautiful, searchable Knowledge Base UI. No backend, no authentication, no server. The user picks a folder once; the app remembers it.

Primary use case: a Microsoft shop employee syncs their Teams channel files via OneDrive desktop sync, opens FolderIQ in Edge or Chrome, picks the synced folder, and gets a Notion/GitHub Docs-quality reading and search experience over their team's shared content.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Scaffold | Vite + React + TypeScript |
| UI components | @fluentui/react-components (Fluent UI v9) |
| Icons | @fluentui/react-icons |
| Markdown | react-markdown + remark-gfm + rehype-highlight |
| Syntax highlighting | highlight.js (github-dark theme) |
| State | Zustand |
| Tree virtualization | @tanstack/react-virtual |
| Folder access | File System Access API (native, no library) |
| Handle persistence | IndexedDB (localStorage cannot store FileSystemDirectoryHandle) |
| Styling | CSS Modules + Fluent UI v9 design tokens |

**Browser support:** Chrome and Edge only (File System Access API). Firefox and Safari receive a friendly unsupported browser message.

---

## Layout

Three-panel layout:

```
┌─────────────────────────────────────────────────────────┐
│  HEADER: App name + Search bar + Open Folder button      │
├─────────────────┬───────────────────────────────────────┤
│                 │                                        │
│  LEFT PANEL     │   RIGHT PANEL                         │
│  Folder Tree    │   Content Viewer                      │
│  (scrollable)   │   (scrollable)                        │
│                 │                                        │
└─────────────────┴───────────────────────────────────────┘
```

- Header is sticky
- Left and right panels scroll independently
- Left panel: `colorNeutralBackground2`; right panel: `colorNeutralBackground1`
- Search results replace the content panel
- Content reading width capped at 780px, centered

---

## TypeScript Types

Defined in `src/types/index.ts`:

```ts
export interface FileNode {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  extension?: string;
  handle: FileSystemFileHandle | FileSystemDirectoryHandle;
  children?: FileNode[];
  fileCount?: number;
  isExpanded?: boolean; // tree expand/collapse state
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

---

## Component Structure

```
src/
  components/
    Header/
      Header.tsx              # app title, search bar, open folder button
      Header.module.css
    FileTree/
      FileTree.tsx            # virtualized tree container
      FileTreeNode.tsx        # individual node (file or folder)
      FileTree.module.css
    ContentViewer/
      ContentViewer.tsx       # orchestrates welcome screen vs. markdown view
      MarkdownRenderer.tsx    # react-markdown configuration
      WelcomeScreen.tsx       # empty state when no folder selected
      ContentViewer.module.css
    SearchResults/
      SearchResults.tsx       # search results list
      SearchResult.tsx        # individual result card
      SearchResults.module.css
    Layout/
      AppLayout.tsx           # three-panel layout shell
      AppLayout.module.css
  store/
    useAppStore.ts            # Zustand store
  utils/
    fileSystem.ts             # File System Access API logic
    search.ts                 # in-memory index + query + highlight
    markdown.ts               # read time, heading extraction
    fileIcons.ts              # extension → Fluent UI icon
  types/
    index.ts                  # all interfaces
  App.tsx
  main.tsx
  index.css                   # global resets only
```

---

## Data Flow

1. User clicks "Open Folder" → `fileSystem.pickFolder()` → directory handle stored in Zustand + persisted to IndexedDB
2. `fileSystem.readDirectory()` recursively builds `FileNode[]` tree → stored in Zustand, loading spinner shown during this
3. `search.buildIndex()` reads all `.md` and `.txt` files and builds an in-memory content index
4. User navigates tree → `selectedFile` updated in store → `ContentViewer` renders
5. User types in search → debounced 300ms → `search.query()` runs against index → results stored in Zustand → `SearchResults` renders in place of content panel
6. On next app load: IndexedDB handle retrieved → browser prompts re-permission → tree rebuilt automatically if granted

---

## File Tree

- Recursively reads full directory on folder pick
- Sort: folders first, then files, alphabetically within each group
- Default state: root expanded, all children collapsed
- Visible file types: `.md`, `.txt`, `.pdf`, `.docx`, `.xlsx`, `.pptx`, `.png`, `.jpg`, `.jpeg`, `.gif`
- File count shown per folder in muted text
- Fluent UI icons per file type (via `fileIcons.ts`)
- Clicking `.md` or `.txt` → opens in content viewer
- Clicking other types → shows "Preview not available — open in native app" in content panel
- **Virtualization:** `@tanstack/react-virtual` virtualizes the flattened visible node list. The tree is flattened to a 1D array of visible nodes (respecting expand/collapse state) and only the viewport-visible rows are rendered. No node count threshold warning needed — virtualization is always active.

---

## Markdown Rendering

Configured in `MarkdownRenderer.tsx`:

- `remark-gfm`: tables, task lists, strikethrough, autolinks
- `rehype-highlight`: syntax highlighting with github-dark theme
- Custom `h1`–`h6` components: clicking heading copies anchor link to clipboard
- Custom `img`: responsive (`max-width: 100%`)
- Custom `a`: external links open in `target="_blank" rel="noopener noreferrer"`
- Read time shown at top: word count ÷ 200, rounded up, displayed as "X min read"
- Last modified date: from `handle.getFile().then(f => f.lastModified)`, formatted as human-readable date
- Typography feels like a documentation site: clear heading hierarchy, comfortable line height, styled blockquotes, bordered tables

---

## Search

- Always-visible search bar in header
- Disabled/placeholder state until a folder is selected
- Triggered on input, debounced 300ms
- Searches: file names, folder names, file contents (`.md` and `.txt` only, from in-memory index)
- Result cards show: file name, breadcrumb path, content snippet with matched term bolded
- Real-time results as user types
- Empty state: friendly message with the search term shown
- Escape key: clears search, returns to previously selected file (or welcome screen)

---

## Welcome Screen

Shown in the content panel when no folder is selected:

- App name + tagline ("Your team's knowledge, beautifully organized")
- Brief explanation
- Numbered instructions:
  1. Sync your Teams/SharePoint folder via OneDrive desktop app
  2. Click "Open Folder" above
  3. Select your synced Teams folder
  4. Browse and search your team's knowledge base
- Prominent "Open Folder" CTA button
- Browser compatibility note (Chrome/Edge required)

---

## Styling & Polish

- All colors, spacing, and typography via Fluent UI v9 design tokens — no raw hex values
- Light/dark mode via `FluentProvider` respecting `prefers-color-scheme`; manual toggle available
- Micro-interactions:
  - Folder expand/collapse: 150ms ease transition
  - File hover: soft background shift
  - Selected file: left accent border in brand color
- Search result cards: hover elevation effect
- Loading state: skeleton shimmer while folder tree builds (not just a spinner)
- Scrollbars: thin, subtly brand-tinted
- Overall aesthetic target: Notion / GitHub Docs — a product people want to open

---

## Error States

| Scenario | Handling |
|---|---|
| Browser doesn't support File System Access API | Full-screen compatibility message |
| User denies folder permission | Friendly retry prompt |
| Folder is empty | Empty state with suggestion |
| File read error | Inline error in content panel, app does not crash |
| Stored handle permission expired | Graceful prompt to re-select folder |

---

## Performance

- Folder tree read shows skeleton shimmer + "Reading folder structure..." message
- In-memory search index built once at folder load time
- Search debounced 300ms
- `FileTreeNode` wrapped in `React.memo`
- Tree virtualized with `@tanstack/react-virtual` (always active, not threshold-gated)

---

## Build Order

1. Project scaffold: `npm create vite@latest . -- --template react-ts`
2. Install dependencies
3. Define types (`src/types/index.ts`)
4. Zustand store (`src/store/useAppStore.ts`)
5. `fileSystem.ts` utilities
6. `AppLayout.tsx` shell (placeholder content)
7. `Header.tsx` (Open Folder wired up)
8. `FileTree.tsx` + `FileTreeNode.tsx` (virtualized, wired to store)
9. `WelcomeScreen.tsx`
10. `MarkdownRenderer.tsx`
11. `ContentViewer.tsx`
12. `search.ts` utilities
13. `SearchResults.tsx` + `SearchResult.tsx`
14. Wire together in `App.tsx`
15. Polish: dark mode toggle, transitions, loading states, error states, browser compatibility warning

---

## Deployment

Static app. `npm run build` produces `dist/`. Deploy to Vercel — no environment variables, no server config. Vercel auto-detects Vite.
