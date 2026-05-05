import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  openArchive: () => ipcRenderer.invoke('dialog:openArchive'),
  getLibrary: () => ipcRenderer.invoke('library:get'),
  addLibraryFolder: () => ipcRenderer.invoke('library:addFolder'),
  openSpecificArchive: (filePath: string) => ipcRenderer.invoke('library:openSpecific', filePath)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
