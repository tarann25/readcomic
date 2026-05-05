import { app, shell, BrowserWindow, ipcMain, dialog, protocol } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { openArchive, getPageBuffer } from './lib/archive'
import { getLibrary, addLibraryFolder, scanAllLibraries } from './lib/library'

// Register scheme as privileged
protocol.registerSchemesAsPrivileged([
  { scheme: 'comic', privileges: { bypassCSP: true, supportFetchAPI: true } }
])

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Scan library on startup
  await scanAllLibraries()

  // Register custom protocol for serving comic pages
  protocol.handle('comic', async (request) => {
    try {
      const url = new URL(request.url)
      const filePath = url.searchParams.get('file')
      const pageIndex = parseInt(url.searchParams.get('page') || '0', 10)

      if (!filePath) {
        return new Response('File path missing', { status: 400 })
      }

      const { buffer, mimeType } = await getPageBuffer(filePath, pageIndex)

      return new Response(buffer, {
        headers: { 'Content-Type': mimeType }
      })
    } catch (error) {
      console.error('Protocol handler error:', error)
      return new Response('Not Found', { status: 404 })
    }
  })

  ipcMain.handle('library:get', () => getLibrary())
  ipcMain.handle('library:addFolder', async () => await addLibraryFolder())
  ipcMain.handle('library:openSpecific', async (_, filePath) => {
    try {
      return await openArchive(filePath)
    } catch (error) {
      console.error('Failed to open archive:', error)
      throw error
    }
  })

  ipcMain.handle('dialog:openArchive', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Comic Archives', extensions: ['cbz', 'zip', 'cbr', 'rar'] }]
    })

    if (canceled || filePaths.length === 0) {
      return null
    }

    try {
      const info = await openArchive(filePaths[0])
      return info
    } catch (error) {
      console.error('Failed to open archive:', error)
      throw error
    }
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
