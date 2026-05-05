import { ElectronAPI } from '@electron-toolkit/preload'

export interface ArchivePage {
  index: number
  name: string
}

export interface ArchiveInfo {
  filePath: string
  pages: ArchivePage[]
}

export interface ComicMetadata {
  id: string
  filePath: string
  title: string
  coverPage: number
  totalPages: number
  progress: number
  dateAdded: number
}

export interface LibraryState {
  directories: string[]
  comics: ComicMetadata[]
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      openArchive: () => Promise<ArchiveInfo | null>
      getLibrary: () => Promise<LibraryState>
      addLibraryFolder: () => Promise<string | null>
      openSpecificArchive: (filePath: string) => Promise<ArchiveInfo>
    }
  }
}
