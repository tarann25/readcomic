import Store from 'electron-store'
import { dialog } from 'electron'
import * as fs from 'fs/promises'
import * as path from 'path'
import { openArchive } from './archive'

interface ComicMetadata {
  id: string
  filePath: string
  title: string
  coverPage: number
  totalPages: number
  progress: number
  dateAdded: number
}

interface LibraryStore {
  directories: string[]
  comics: ComicMetadata[]
}

const store = new Store<LibraryStore>({
  defaults: {
    directories: [],
    comics: []
  }
})

export const getLibrary = () => {
  return {
    directories: store.get('directories'),
    comics: store.get('comics')
  }
}

export const addLibraryFolder = async (): Promise<string | null> => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openDirectory']
  })

  if (canceled || filePaths.length === 0) {
    return null
  }

  const folderPath = filePaths[0]
  const dirs = store.get('directories')

  if (!dirs.includes(folderPath)) {
    store.set('directories', [...dirs, folderPath])
    await scanFolder(folderPath)
  }

  return folderPath
}

const scanFolder = async (folderPath: string) => {
  const files = await fs.readdir(folderPath, { withFileTypes: true })
  const comics = store.get('comics')
  const existingPaths = new Set(comics.map((c) => c.filePath))

  for (const file of files) {
    if (
      file.isFile() &&
      (file.name.endsWith('.cbz') ||
        file.name.endsWith('.zip') ||
        file.name.endsWith('.cbr') ||
        file.name.endsWith('.rar'))
    ) {
      const filePath = path.join(folderPath, file.name)

      if (!existingPaths.has(filePath)) {
        try {
          const info = await openArchive(filePath)
          if (info.pages.length > 0) {
            const comic: ComicMetadata = {
              id: Buffer.from(filePath).toString('base64'),
              filePath,
              title: file.name.replace(/\.(cbz|zip|cbr|rar)$/i, ''),
              coverPage: info.pages[0].index,
              totalPages: info.pages.length,
              progress: 0,
              dateAdded: Date.now()
            }
            comics.push(comic)
            store.set('comics', comics)
          }
        } catch (err) {
          console.error(`Failed to scan comic ${filePath}:`, err)
        }
      }
    }
  }
}

export const scanAllLibraries = async () => {
  const dirs = store.get('directories')
  for (const dir of dirs) {
    await scanFolder(dir)
  }
}
