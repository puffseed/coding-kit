/**
 * 业务说明：Electron 主进程（coding-kit 文档预览客户端 · 精简单文件实现）
 * - 无框窗口（frame:false），标题栏由渲染端 DesktopTitleBar 充当（拖拽区 + 窗口控制经 preload 桥 IPC）
 * - 加载目标：开发态 ELECTRON_DEV_URL（vite dev server）；生产态 apps/dist/index.html（随构建打包，离线可用）
 * - 预览数据（md 文档 / 组件示例 / 配图）均为构建期打包，无运行时网络请求
 */
const { app, BrowserWindow, ipcMain, nativeTheme } = require('electron')
const path = require('path')
const fs = require('fs')

const ROOT = path.join(__dirname, '..')
const DIST_INDEX = path.join(ROOT, 'apps', 'dist', 'index.html')
const ICON_PNG = path.join(__dirname, 'assets', 'icon.png')
const DEV_URL = process.env.ELECTRON_DEV_URL || ''

/** 单实例锁：重复启动统一聚焦已有窗口 */
if (!app.requestSingleInstanceLock()) {
  app.quit()
}

let mainWindow = null

function windowIcon() {
  // png 转窗口图标（win 下 ico 由 electron-builder 打入 exe，运行时窗口图标用 png 兜底）
  return ICON_PNG
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    show: false,
    frame: false,
    icon: windowIcon(),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#1c1c1e' : '#f5f5f7',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  })

  if (DEV_URL) {
    void mainWindow.loadURL(DEV_URL)
  } else {
    void mainWindow.loadFile(DIST_INDEX)
  }

  mainWindow.once('ready-to-show', () => mainWindow.show())

  /* 最大化状态变化 → 通知渲染端刷新标题栏按钮图标态 */
  const sendMaximized = () => {
    mainWindow?.webContents.send('desktop:maximized-changed', mainWindow.isMaximized())
  }
  mainWindow.on('maximize', sendMaximized)
  mainWindow.on('unmaximize', sendMaximized)

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/* 桌面端 IPC（窗口控制 / 图标） */
ipcMain.handle('desktop:minimize', () => mainWindow?.minimize())
ipcMain.handle('desktop:maximize-toggle', () => {
  if (!mainWindow) return
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})
ipcMain.handle('desktop:close', () => mainWindow?.close())
ipcMain.handle('desktop:is-maximized', () => Boolean(mainWindow?.isMaximized()))
ipcMain.handle('desktop:app-icon', () => {
  try {
    const base64 = fs.readFileSync(ICON_PNG).toString('base64')
    return `data:image/png;base64,${base64}`
  } catch {
    return undefined
  }
})

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  app.quit()
})

app.on('activate', () => {
  if (!mainWindow) createWindow()
})
