import * as yauzl from 'yauzl'
import * as path from 'path'
import * as fs from 'fs/promises'
import { createExtractorFromData, Extractor } from 'node-unrar-js'

export interface ArchivePage {
  index: number
  name: string
}

export interface ArchiveInfo {
  filePath: string
  pages: ArchivePage[]
  type: 'zip' | 'rar'
}

const isImage = (fileName: string) => {
  const ext = path.extname(fileName).toLowerCase()
  return ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp'].includes(ext)
}

// Cache open archives
const zipCache = new Map<string, { zipfile: yauzl.ZipFile; entries: yauzl.Entry[] }>()
const rarCache = new Map<
  string,
  { extractor: Extractor<Uint8Array>; entries: string[]; data: Uint8Array }
>()

export const openArchive = async (filePath: string): Promise<ArchiveInfo> => {
  const ext = path.extname(filePath).toLowerCase()

  if (ext === '.cbr' || ext === '.rar') {
    const data = await fs.readFile(filePath)
    const extractor = await createExtractorFromData({ data: data.buffer as ArrayBuffer })
    const list = extractor.getFileList()

    const entries: string[] = []
    const pages: ArchivePage[] = []

    const fileHeaders = Array.from(list.fileHeaders)
    fileHeaders.forEach((header) => {
      if (!header.flags.directory && isImage(header.name)) {
        entries.push(header.name)
      }
    })

    entries.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))

    entries.forEach((name, index) => {
      pages.push({ index, name })
    })

    rarCache.set(filePath, { extractor, entries, data })
    return { filePath, pages, type: 'rar' }
  } else {
    return new Promise((resolve, reject) => {
      yauzl.open(filePath, { lazyEntries: true, autoClose: false }, (err, zipfile) => {
        if (err || !zipfile) {
          return reject(err || new Error('Failed to open archive'))
        }

        const entries: yauzl.Entry[] = []
        const pages: ArchivePage[] = []

        zipfile.readEntry()
        zipfile.on('entry', (entry: yauzl.Entry) => {
          if (!entry.fileName.endsWith('/')) {
            if (isImage(entry.fileName)) {
              entries.push(entry)
            }
          }
          zipfile.readEntry()
        })

        zipfile.on('end', () => {
          entries.sort((a, b) =>
            a.fileName.localeCompare(b.fileName, undefined, { numeric: true, sensitivity: 'base' })
          )

          entries.forEach((entry, index) => {
            pages.push({ index, name: entry.fileName })
          })

          zipCache.set(filePath, { zipfile, entries })
          resolve({ filePath, pages, type: 'zip' })
        })

        zipfile.on('error', (err) => {
          reject(err)
        })
      })
    })
  }
}

export const getPageBuffer = (
  filePath: string,
  pageIndex: number
): Promise<{ buffer: Buffer; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const getMimeType = (fileName: string) => {
      const ext = path.extname(fileName).toLowerCase()
      let mimeType = 'image/jpeg'
      if (ext === '.png') mimeType = 'image/png'
      else if (ext === '.webp') mimeType = 'image/webp'
      else if (ext === '.gif') mimeType = 'image/gif'
      else if (ext === '.bmp') mimeType = 'image/bmp'
      return mimeType
    }

    if (rarCache.has(filePath)) {
      try {
        const { extractor, entries } = rarCache.get(filePath)!
        const entryName = entries[pageIndex]

        if (!entryName) return reject(new Error('Page not found'))

        const extracted = extractor.extract({ files: [entryName] })
        const files = Array.from(extracted.files)

        if (files.length === 0 || !files[0].extraction) {
          return reject(new Error('Failed to extract file'))
        }

        const buffer = Buffer.from(files[0].extraction)
        resolve({ buffer, mimeType: getMimeType(entryName) })
      } catch (err) {
        reject(err)
      }
      return
    }

    const archive = zipCache.get(filePath)
    if (!archive) {
      return reject(new Error('Archive not opened'))
    }

    const { zipfile, entries } = archive
    const entry = entries[pageIndex]

    if (!entry) {
      return reject(new Error('Page not found'))
    }

    zipfile.openReadStream(entry, (err, readStream) => {
      if (err || !readStream) {
        return reject(err || new Error('Failed to read stream'))
      }

      const chunks: Buffer[] = []
      readStream.on('data', (chunk) => chunks.push(chunk as Buffer))
      readStream.on('end', () => {
        const buffer = Buffer.concat(chunks)
        resolve({ buffer, mimeType: getMimeType(entry.fileName) })
      })
      readStream.on('error', reject)
    })
  })
}
