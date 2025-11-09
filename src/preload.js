// See the Electron documentation for details on how to use preload scripts.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  listFiles: (algo) => ipcRenderer.invoke('files:list', algo),
  readFile: (filePath) => ipcRenderer.invoke('file:readFile', filePath),
  runAlgorithm: (algo, data) => ipcRenderer.invoke('algorithm:run', algo, data)
});