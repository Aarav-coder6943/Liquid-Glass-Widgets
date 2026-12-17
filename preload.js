const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  getWeather: () => ipcRenderer.invoke('get-weather'),
  getGreeting: () => ipcRenderer.invoke('get-greeting'),
  getUsername: () => ipcRenderer.invoke('get-username'),
  getConnectedDevices: () => ipcRenderer.invoke('get-connected-devices'),
});
