import { create } from 'zustand'

interface ArchivePage {
  index: number
  name: string
}

interface ArchiveInfo {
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

interface ReaderState {
  view: 'library' | 'reader'
  currentArchive: ArchiveInfo | null
  library: LibraryState

  // Actions
  loadLibrary: () => Promise<void>
  addFolder: () => Promise<void>
  openArchive: () => Promise<void>
  openSpecificArchive: (filePath: string) => Promise<void>
  closeArchive: () => void
  setView: (view: 'library' | 'reader') => void
}

export const useReaderStore = create<ReaderState>((set) => ({
  view: 'library',
  currentArchive: null,
  library: { directories: [], comics: [] },

  loadLibrary: async () => {
    try {
      const lib = await window.api.getLibrary()
      set({ library: lib })
    } catch (e) {
      console.error('Failed to load library', e)
    }
  },

  addFolder: async () => {
    try {
      const added = await window.api.addLibraryFolder()
      if (added) {
        // Refresh library
        const lib = await window.api.getLibrary()
        set({ library: lib })
      }
    } catch (e) {
      console.error('Failed to add folder', e)
    }
  },

  openSpecificArchive: async (filePath: string) => {
    try {
      const info = await window.api.openSpecificArchive(filePath)
      if (info) {
        set({ currentArchive: info, view: 'reader' })
      }
    } catch (e) {
      console.error('Failed to open specific archive', e)
    }
  },

  openArchive: async () => {
    try {
      const info = await window.api.openArchive()
      if (info) {
        set({ currentArchive: info, view: 'reader' })
      }
    } catch (error) {
      console.error('Failed to open archive:', error)
    }
  },

  closeArchive: () => set({ currentArchive: null, view: 'library' }),
  setView: (view) => set({ view })
}))
