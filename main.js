const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const os = require('os');
const si = require('systeminformation');

let mainWindow;
let tray;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: screenWidth,
    height: screenHeight,
    x: 0, y: 0,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.on('blur', () => {
    if (!process.argv.includes('--dev')) mainWindow.setOpacity(0.25);
  });
  mainWindow.on('focus', () => mainWindow.setOpacity(1));

  const iconData = nativeImage.createFromBuffer(
    Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARzklUCAgICHwIZIgAAAa1JREFUOE+lU8FqwkAQXYwVDx4EwYNIvXgTz16keOqh4A94EYRCL16kf6D0IvQDehD/k5OQS6HQi1cRBIEgCDkUUlppm2ZtNzU2u8YYkocOm52Z997MvJ2F4zjg9XphGAau12s4HA7BMIz8YBiGME0T5/MZfD4f2u02wuEw0uk0KpUKCIJIr9dDo9HAbDbDdDrFZDKBy+XCYrEAAEin0wgGg9jtdshkMoVAr9eL6XSK6/VqAapUKigUCpjP5yBJEoFAwBYIhUJwOp0olUq2j0YikU0mkz9LBoMBwuGw1Zbn88Fms0GhUGg2m9Wq0+m0bq/XQ6lUQq/XQ6vVwn6/h9PpRDweR6VSQbFYhNPpRDKZRDQaxXq9RqfTQSQSQTQaxWazwW63Qz6fRzabBQDSAfb7PQqFAkzTRL/fRywWw3w+R6VSQavVIkC/38d4PMZkMsFkMsFsNkM0GqXnPp+P7r1eD9vtFqPRiGo+n6Pf7yMQCFArSZJIk8lEp9OJ3G43JRIJer1eGgwGpFQqSS6XUzabJZ1OR6VSiTRNQ61WI7VaTan/lYfDIVZXfD6f2O12eL1enE4nuN1uxGIxaLVaZDIZGIaBQCCA8/mMyWRCJpMRhmFgt9uRz+cRCAQQDofh8/mg0WiQTCbBMAyttltBJpOBVquFx+NBuVz+ASIUvpRJBcFdAAAAAElFTkSuQmCC', 'base64'),
    { width: 16, height: 16 }
  );

  tray = new Tray(iconData);
  tray.setToolTip('Desktop Widgets');
  const ctxMenu = Menu.buildFromTemplate([
    { label: 'Show/Hide', click: () => { mainWindow.isVisible() ? mainWindow.hide() : (mainWindow.show(), mainWindow.focus()); } },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]);
  tray.setContextMenu(ctxMenu);
  tray.on('click', () => { mainWindow.isVisible() ? mainWindow.hide() : (mainWindow.show(), mainWindow.focus()); });

  if (process.argv.includes('--dev')) mainWindow.webContents.openDevTools({ mode: 'detach' });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('get-system-info', async () => {
  try {
    const [cpu, mem, disk, battery, gpu] = await Promise.all([
      si.currentLoad(), si.mem(), si.fsSize(), si.battery(), si.graphics(),
    ]);
    return {
      cpu: Math.round(cpu.currentLoad),
      ram: { percentage: Math.round((mem.used / mem.total) * 100), used: Math.round(mem.used / 1024 / 1024 / 1024 * 10) / 10, total: Math.round(mem.total / 1024 / 1024 / 1024 * 10) / 10 },
      storage: disk.length > 0 ? { percentage: disk[0].use, used: Math.round(disk[0].used / 1024 / 1024 / 1024 * 10) / 10, total: Math.round(disk[0].size / 1024 / 1024 / 1024 * 10) / 10 } : null,
      battery: battery.hasBattery ? { percentage: Math.round(battery.percent), charging: battery.ischarging } : null,
      gpu: gpu.controllers && gpu.controllers.length > 0 ? { temperature: gpu.controllers[0].temperatureGpu || null } : null,
      uptime: os.uptime(),
      hostname: os.hostname(),
    };
  } catch { return null; }
});

ipcMain.handle('get-weather', async () => {
  try {
    const response = await fetch('https://wttr.in/Ludhiana?format=j1');
    const data = await response.json();
    const current = data.current_condition[0];
    return {
      temp: current.temp_C,
      feelsLike: current.FeelsLikeC,
      humidity: current.humidity,
      windSpeed: current.windspeedKmph,
      windDir: current.winddir16Point,
      desc: current.weatherDesc[0]?.value || 'Clear',
    };
  } catch { return null; }
});

ipcMain.handle('get-greeting', () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
});

ipcMain.handle('get-username', () => os.userInfo().username);

ipcMain.handle('get-connected-devices', async () => {
  try {
    const [battery, usbDevices] = await Promise.all([
      si.battery(),
      si.usb().catch(() => []),
    ]);

    const devices = [];

    // Laptop battery
    if (battery.hasBattery) {
      devices.push({
        name: 'Laptop',
        type: 'laptop',
        percentage: Math.round(battery.percent),
        charging: battery.ischarging,
      });
    }

    // USB peripherals (filter meaningful ones)
    const seen = new Set();
    for (const usb of usbDevices.slice(0, 8)) {
      const name = usb.name || usb.product || 'Unknown Device';
      if (!seen.has(name) && name.length > 1 && !name.includes('root_hub') && !name.includes('USB 2.0')) {
        seen.add(name);
        devices.push({
          name: name.substring(0, 20),
          type: 'usb',
          percentage: null,
          charging: false,
        });
      }
    }

    return devices;
  } catch { return []; }
});
