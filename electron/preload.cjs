const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('imageTool', {
  pickImages: () => ipcRenderer.invoke('images:pick'),
  processImages: (payload) => ipcRenderer.invoke('images:process', payload),
  exportZip: (payload) => ipcRenderer.invoke('images:exportZip', payload)
});
