export interface FileNode {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  extension?: string;
  lastModified?: number;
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
