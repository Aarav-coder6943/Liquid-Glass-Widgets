// ============================================
// Desktop Widgets — Application Entry
// ============================================

(function() {
  'use strict';

  if (window.electronAPI) document.body.classList.add('electron-ready');

  const reg = new WidgetSystem.Registry();

  function init() {
    reg
      .register('clock', new WidgetSystem.ClockWidget())
      .register('stats', new WidgetSystem.StatsWidget())
      .register('weather', new WidgetSystem.WeatherWidget())
      .register('devices', new WidgetSystem.DevicesWidget())
      .register('quote', new WidgetSystem.QuoteWidget());

    // Clock: continuous (RAF)
    reg.get('clock').start();
    // Stats: every 2s
    reg.get('stats').start(2000);
    // Weather: every 10 min
    reg.get('weather').start(600000);
    // Devices: every 30s
    reg.get('devices').start(30000);
    // Quote: on start
    reg.get('quote').start();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        reg.get('stats')?.stop();
        reg.get('devices')?.stop();
      } else {
        reg.get('stats')?.start(2000);
        reg.get('devices')?.start(30000);
        reg.get('weather')?.update();
      }
    });

    window.addEventListener('online', () => { reg.get('weather')?.update(); });
    window.addEventListener('offline', () => {});

    console.log('%c\u2728 Desktop Widgets', 'font-size:16px;font-weight:bold;color:rgba(255,255,255,0.9)');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.__widgets = reg;
})();
