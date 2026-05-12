const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const sharp = require('sharp');
const archiver = require('archiver');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 980,
    minHeight: 700,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#f1f5f9',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('images:pick', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'avif', 'tiff'] }]
  });
  return result.canceled ? [] : result.filePaths;
});

ipcMain.handle('images:process', async (_event, payload) => {
  const { files, options } = payload;
  const outputDir = path.join(os.tmpdir(), `image-batch-studio-${Date.now()}`);
  await fsp.mkdir(outputDir, { recursive: true });

  const quality = Math.max(1, Math.min(100, Number(options.quality || 80)));

  const results = [];
  for (const srcPath of files) {
    const meta = await sharp(srcPath).metadata();
    const srcW = meta.width || 0;
    const srcH = meta.height || 0;

    let width = srcW;
    let height = srcH;

    if (options.mode === 'ratio') {
      const ratio = Math.max(1, Number(options.ratio || 100)) / 100;
      width = Math.round(srcW * ratio);
      height = Math.round(srcH * ratio);
    }
    if (options.mode === 'longEdge' && Number(options.longEdge) > 0) {
      const edge = Number(options.longEdge);
      if (srcW >= srcH) {
        width = edge;
        height = Math.round((srcH / srcW) * edge);
      } else {
        height = edge;
        width = Math.round((srcW / srcH) * edge);
      }
    }
    if (options.mode === 'width' && Number(options.width) > 0) {
      width = Number(options.width);
      height = Math.round((srcH / srcW) * width);
    }
    if (options.mode === 'height' && Number(options.height) > 0) {
      height = Number(options.height);
      width = Math.round((srcW / srcH) * height);
    }

    const format = options.format === 'png' ? 'png' : 'jpeg';
    const ext = format === 'png' ? 'png' : 'jpg';
    const fileName = `${path.parse(srcPath).name}.${ext}`;
    const outPath = path.join(outputDir, fileName);

    let pipeline = sharp(srcPath).resize(width, height, { fit: 'fill' });
    pipeline = format === 'png' ? pipeline.png({ quality }) : pipeline.jpeg({ quality });
    await pipeline.toFile(outPath);

    results.push({ source: srcPath, output: outPath, width, height });
  }

  return { outputDir, results };
});

ipcMain.handle('images:exportZip', async (_event, { outputDir }) => {
  const save = await dialog.showSaveDialog(mainWindow, {
    defaultPath: `processed-images-${Date.now()}.zip`,
    filters: [{ name: 'ZIP', extensions: ['zip'] }]
  });

  if (save.canceled || !save.filePath) return { canceled: true };

  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(save.filePath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    output.on('close', resolve);
    archive.on('error', reject);
    archive.pipe(output);
    archive.directory(outputDir, false);
    archive.finalize();
  });

  return { canceled: false, zipPath: save.filePath };
});
