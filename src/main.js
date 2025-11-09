import { app, BrowserWindow, ipcMain, dialog } from 'electron'; 
import path from 'node:path'; 
import fs from 'node:fs'; 
import started from 'electron-squirrel-startup'; 
import closestPair from '../algorithms/closestPair.js'; 
import karatsuba from '../algorithms/karatsuba.js'; 

if (started) { 
  app.quit(); 
} 

function createWindow() { 
  const mainWindow = new BrowserWindow({ 
    width: 800, 
    height: 600, 
    webPreferences: { 
      preload: path.join(__dirname, 'preload.js'), 
      contextIsolation: true, 
      nodeIntegration: false 
    } 
  }); 
  
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) { 
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL); 
  } else { 
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)); 
  } 
  mainWindow.webContents.openDevTools(); 
} 

ipcMain.handle('files:list', async (_event, algo) => { 
  const subfolder = algo === 'karatsuba' ? 'karatsuba' : 'closest_pair'; 
  const dir = path.join(app.getAppPath(), 'data', subfolder); 
  try { 
    const names = await fs.promises.readdir(dir); 
    const txts = names 
      .filter(n => /\.txt$/i.test(n)) 
      .sort((a, b) => { 
        const na = a.match(/(\d+)/); 
        const nb = b.match(/(\d+)/); 
        if (na && nb) return Number(na[1]) - Number(nb[1]); 
        return a.localeCompare(b); 
      }); 
      return txts.map(n => ({ name: n, path: path.join(dir, n) })); 
  } catch (e) { 
      console.error('files:list error', e); return []; 
  } 
}); 

ipcMain.handle('file:readFile', async (_event, filePath) => { 
  return fs.readFileSync(filePath, 'utf-8'); 
}); 

ipcMain.handle('algorithm:run', async (_event, type, data) => {
  try {
    if (type === 'closestPair') {
      const points = data
        .trim()
        .split(/\r?\n/)
        .filter(l => l.trim())
        .map(line => {
          const [x, y] = line.trim().split(/\s+/).map(Number);
          return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
        })
        .filter(Boolean);

      if (points.length < 2) return { error: 'Need at least two valid points' };

      const Px = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
      const Py = [...points].sort((a, b) => a.y - b.y || a.x - b.x);
      const res = closestPair(Px, Py);
      return res;
    } else if (type === 'karatsuba') {
      const [a, b] = data.trim().split(/\s+/);
      const res = karatsuba(a, b);
      console.log('Karatsuba product:', res.product);
      console.log('Karatsuba logs:', res.logs);
      return res;
    }
    return { error: 'Unknown algorithm type' };
  } catch (err) {
    console.error('algorithm:run error', err);
    return { error: err.message || String(err) };
  }
}); 

app.whenReady().then(() => { 
  createWindow(); 
  app.on('activate', () => { 
    if (BrowserWindow.getAllWindows().length === 0) createWindow(); 
  }); 
}); 

app.on('window-all-closed', () => { 
  if (process.platform !== 'darwin') app.quit(); 
});