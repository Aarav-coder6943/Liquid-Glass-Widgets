// ============================================
// Desktop Widgets — 5 Interactive Components
// ============================================

window.WidgetSystem = (() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const rand = (min,max) => Math.floor(Math.random()*(max-min+1))+min;

  // ================ DIGITAL CLOCK ================
  class ClockWidget {
    constructor() {
      this.timeEl = $('clockTime');
      this.secEl = $('clockSeconds');
      this.dateEl = $('clockDate');
      this.greetEl = $('clockGreeting');
      this.is24h = true;
      this.rafId = null;

      if (this.timeEl) this.timeEl.addEventListener('click', () => {
        this.is24h = !this.is24h;
        this._toast(this.is24h ? '24-hour format' : '12-hour format');
      });
    }

    start() { this._tick(); return this; }
    stop() { if (this.rafId) cancelAnimationFrame(this.rafId); }

    _tick() {
      const now = new Date();
      let h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      const ms = now.getMilliseconds();

      let display = '';
      let ampm = '';
      if (this.is24h) {
        display = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
      } else {
        ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        display = `${h}:${String(m).padStart(2,'0')} ${ampm}`;
      }

      if (this.timeEl) this.timeEl.textContent = display;
      if (this.secEl) this.secEl.textContent = String(s).padStart(2,'0');

      if (this.dateEl) {
        this.dateEl.textContent = now.toLocaleDateString('en-US', {
          weekday:'long', month:'long', day:'numeric', year:'numeric'
        });
      }

      // Update greeting every hour
      if (!this._lastHour || now.getHours() !== this._lastHour) {
        this._lastHour = now.getHours();
        if (this.greetEl) {
          const greet = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';
          this.greetEl.textContent = greet;
        }
      }

      this.rafId = requestAnimationFrame(() => this._tick());
    }

    _toast(msg) {
      const t = document.createElement('div');
      t.style.cssText='position:fixed;bottom:40px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:white;padding:6px 16px;border-radius:8px;font-family:var(--font);font-size:12px;z-index:9999;pointer-events:none;border:0.5px solid rgba(255,255,255,0.08);opacity:0;transition:opacity .3s';
      t.textContent=msg;
      document.body.appendChild(t);
      requestAnimationFrame(()=>t.style.opacity='1');
      setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1200);
    }
  }

  // ================ SYSTEM STATS ================
  class StatsWidget {
    constructor() {
      this.cpuFill = $('cpuFill');
      this.cpuVal = $('cpuVal');
      this.ramFill = $('ramFill');
      this.ramVal = $('ramVal');
      this.diskFill = $('diskFill');
      this.diskVal = $('diskVal');
      this.gpuFill = $('gpuFill');
      this.gpuVal = $('gpuVal');
      this.uptimeVal = $('uptimeVal');
      this.refreshBtn = $('statsRefresh');

      if (this.refreshBtn) this.refreshBtn.addEventListener('click', () => {
        this.update();
        this._toast('Stats refreshed');
      });
    }

    start(interval) {
      this.update();
      this._interval = setInterval(() => this.update(), interval);
    }
    stop() { if (this._interval) clearInterval(this._interval); }

    async update() {
      if (window.electronAPI?.getSystemInfo) {
        try {
          const info = await window.electronAPI.getSystemInfo();
          if (!info) return this._setEmpty();

          if (this.cpuFill) this.cpuFill.style.width = `${info.cpu}%`;
          if (this.cpuVal) this.cpuVal.textContent = `${info.cpu}%`;

          if (this.ramFill) this.ramFill.style.width = `${info.ram.percentage}%`;
          if (this.ramVal) this.ramVal.textContent = `${info.ram.percentage}%`;

          if (info.storage) {
            if (this.diskFill) this.diskFill.style.width = `${info.storage.percentage}%`;
            if (this.diskVal) this.diskVal.textContent = `${info.storage.percentage}%`;
          }

          if (this.gpuVal) {
            const temp = info.gpu?.temperature;
            this.gpuVal.textContent = temp ? `${Math.round(temp)}\u00B0C` : '--\u00B0C';
          }
          if (this.gpuFill) this.gpuFill.style.width = info.gpu?.temperature ? `${Math.min(100,info.gpu.temperature/1.2)}%` : '0%';

          if (this.uptimeVal && info.uptime) {
            const h = Math.floor(info.uptime / 3600);
            const m = Math.floor((info.uptime % 3600) / 60);
            this.uptimeVal.textContent = `${h}h ${m}m`;
          }
          return;
        } catch {}
      }
      this._setEmpty();
    }

    _setEmpty() {
      if(this.cpuVal)this.cpuVal.textContent='--%';
      if(this.ramVal)this.ramVal.textContent='--%';
      if(this.diskVal)this.diskVal.textContent='--%';
      if(this.gpuVal)this.gpuVal.textContent='--\u00B0C';
      if(this.uptimeVal)this.uptimeVal.textContent='--';
    }

    _toast(msg) {
      const t=document.createElement('div');
      t.style.cssText='position:fixed;bottom:40px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:white;padding:6px 16px;border-radius:8px;font-family:var(--font);font-size:12px;z-index:9999;pointer-events:none;border:0.5px solid rgba(255,255,255,0.08);opacity:0;transition:opacity .3s';
      t.textContent=msg;
      document.body.appendChild(t);
      requestAnimationFrame(()=>t.style.opacity='1');
      setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1200);
    }
  }

  // ================ WEATHER ================
  class WeatherWidget {
    constructor() {
      this.locationEl = $('weatherLocation');
      this.iconEl = $('weatherIcon');
      this.tempEl = $('weatherTemp');
      this.descEl = $('weatherDesc');
      this.humidityEl = $('weatherHumidity');
      this.windEl = $('weatherWind');
      this.feelsEl = $('weatherFeels');
      this.refreshBtn = $('weatherRefresh');

      if (this.refreshBtn) this.refreshBtn.addEventListener('click', () => {
        this.update();
        this._toast('Weather updated');
      });
    }

    start(interval) {
      this.update();
      this._interval = setInterval(() => this.update(), interval);
    }
    stop() { if (this._interval) clearInterval(this._interval); }

    async update() {
      if (window.electronAPI?.getWeather) {
        try {
          const data = await window.electronAPI.getWeather();
          if (!data) return this._setEmpty();

          if (this.locationEl) this.locationEl.textContent = 'Ludhiana, Punjab';
          if (this.tempEl) this.tempEl.textContent = `${data.temp}\u00B0`;
          if (this.descEl) this.descEl.textContent = data.desc;
          if (this.humidityEl) this.humidityEl.textContent = `${data.humidity}%`;
          if (this.windEl) this.windEl.textContent = `${data.windSpeed} km/h ${data.windDir}`;
          if (this.feelsEl) this.feelsEl.textContent = `${data.feelsLike}\u00B0`;

          if (this.iconEl) {
            const d = (data.desc||'').toLowerCase();
            let emoji = '\u2600\uFE0F';
            if (d.includes('sun')||d.includes('clear')) emoji = '\u2600\uFE0F';
            else if (d.includes('cloud')&&d.includes('sun')) emoji = '\u26C5';
            else if (d.includes('cloud')||d.includes('overcast')) emoji = '\u2601\uFE0F';
            else if (d.includes('rain')||d.includes('drizzle')) emoji = '\uD83C\uDF27\uFE0F';
            else if (d.includes('thunder')) emoji = '\u26C8\uFE0F';
            else if (d.includes('snow')) emoji = '\u2744\uFE0F';
            else if (d.includes('fog')||d.includes('mist')||d.includes('haze')) emoji = '\uD83C\uDF2B\uFE0F';
            this.iconEl.textContent = emoji;
          }
          return;
        } catch {}
      }
      this._setEmpty();
    }

    _setEmpty() {
      if(this.tempEl)this.tempEl.textContent='--\u00B0';
      if(this.descEl)this.descEl.textContent='--';
      if(this.humidityEl)this.humidityEl.textContent='--%';
      if(this.windEl)this.windEl.textContent='--';
      if(this.feelsEl)this.feelsEl.textContent='--\u00B0';
    }

    _toast(msg) {
      const t=document.createElement('div');
      t.style.cssText='position:fixed;bottom:40px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:white;padding:6px 16px;border-radius:8px;font-family:var(--font);font-size:12px;z-index:9999;pointer-events:none;border:0.5px solid rgba(255,255,255,0.08);opacity:0;transition:opacity .3s';
      t.textContent=msg;
      document.body.appendChild(t);
      requestAnimationFrame(()=>t.style.opacity='1');
      setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1200);
    }
  }

  // ================ CONNECTED DEVICES ================
  class DevicesWidget {
    constructor() {
      this.listEl = $('deviceList');
      this.refreshBtn = $('devicesRefresh');
      this._devices = [];

      if (this.refreshBtn) this.refreshBtn.addEventListener('click', () => {
        this.update();
        this._toast('Scanning devices...');
      });
    }

    start(interval) {
      this.update();
      this._interval = setInterval(() => this.update(), interval);
    }
    stop() { if (this._interval) clearInterval(this._interval); }

    async update() {
      if (!this.listEl) return;

      let devices = [];

      if (window.electronAPI?.getConnectedDevices) {
        try {
          devices = await window.electronAPI.getConnectedDevices() || [];
        } catch {}
      }

      // Fallback: computer battery always
      if (devices.length === 0) {
        devices.push({ name: 'Laptop', type: 'laptop', percentage: null, charging: false });
      }

      this._devices = devices;
      this._render();
    }

    _render() {
      if (!this.listEl) return;
      this.listEl.innerHTML = this._devices.map(d => {
        const pct = d.percentage;
        const charge = d.charging;
        const pctStr = pct !== null && pct !== undefined ? `${pct}%` : '--';
        const icon = d.type === 'laptop' ? '\uD83D\uDD0B' : d.type === 'usb' ? '\uD83D\uDDC4\uFE0F' : '\uD83D\uDD0C';
        const chargeText = charge ? ' <span class="dev-charging">\u26A1</span>' : '';
        // Click a device to see more info
        return `<div class="device-item" data-device='${JSON.stringify(d).replace(/'/g,"&#39;")}'>
          <span>${icon}</span>
          <span class="dev-name">${d.name}</span>
          <span class="dev-battery">${pctStr}${chargeText}</span>
        </div>`;
      }).join('');

      // Click handler for device items
      this.listEl.querySelectorAll('.device-item').forEach(el => {
        el.addEventListener('click', () => {
          try {
            const data = JSON.parse(el.dataset.device);
            this._toast(`${data.name}: ${data.percentage !== null ? data.percentage + '% battery' : 'Connected'}${data.charging ? ' (Charging)' : ''}`);
          } catch {}
        });
      });
    }

    _toast(msg) {
      const t=document.createElement('div');
      t.style.cssText='position:fixed;bottom:40px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:white;padding:6px 16px;border-radius:8px;font-family:var(--font);font-size:12px;z-index:9999;pointer-events:none;border:0.5px solid rgba(255,255,255,0.08);opacity:0;transition:opacity .3s';
      t.textContent=msg;
      document.body.appendChild(t);
      requestAnimationFrame(()=>t.style.opacity='1');
      setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1800);
    }
  }

  // ================ RANDOM QUOTE ================
  class QuoteWidget {
    constructor() {
      this.textEl = $('quoteText');
      this.authorEl = $('quoteAuthor');
      this.newBtn = $('newQuoteBtn');

      this.quotes = [
        { text: 'Design is not just what it looks like and feels like. Design is how it works.', author: 'Steve Jobs' },
        { text: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' },
        { text: 'The details are not the details. They make the design.', author: 'Charles Eames' },
        { text: 'Good design is as little design as possible.', author: 'Dieter Rams' },
        { text: 'Creativity is intelligence having fun.', author: 'Albert Einstein' },
        { text: 'Stay hungry, stay foolish.', author: 'Steve Jobs' },
        { text: 'Innovation distinguishes between a leader and a follower.', author: 'Steve Jobs' },
        { text: 'Design is thinking made visual.', author: 'Saul Bass' },
        { text: 'Less is more.', author: 'Ludwig Mies van der Rohe' },
        { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
        { text: 'Your time is limited, don\'t waste it living someone else\'s life.', author: 'Steve Jobs' },
        { text: 'Have the courage to follow your heart and intuition.', author: 'Steve Jobs' },
        { text: 'Quality is more important than quantity. One home run is much better than two doubles.', author: 'Steve Jobs' },
        { text: 'Sometimes life is going to hit you in the head with a brick. Don\'t lose faith.', author: 'Steve Jobs' },
        { text: 'The people who are crazy enough to think they can change the world are the ones who do.', author: 'Apple Inc.' },
        { text: 'Perfection is not when there is no more to add, but no more to take away.', author: 'Antoine de Saint-Exup\u00E9ry' },
        { text: 'The best way to predict the future is to invent it.', author: 'Alan Kay' },
        { text: 'Everything should be made as simple as possible, but not simpler.', author: 'Albert Einstein' },
        { text: 'The only source of knowledge is experience.', author: 'Albert Einstein' },
        { text: 'Try not to become a man of success, but rather try to become a man of value.', author: 'Albert Einstein' },
      ];

      this._lastIdx = -1;

      if (this.newBtn) this.newBtn.addEventListener('click', () => {
        this._random();
        this._toast('New quote shown');
      });

      if (this.textEl) this.textEl.addEventListener('click', () => this._random());
    }

    start() { this._random(); return this; }
    stop() {}

    _random() {
      let idx;
      do { idx = rand(0, this.quotes.length - 1); } while (idx === this._lastIdx && this.quotes.length > 1);
      this._lastIdx = idx;
      const q = this.quotes[idx];
      if (this.textEl) this.textEl.textContent = `\u201C${q.text}\u201D`;
      if (this.authorEl) this.authorEl.textContent = `\u2014 ${q.author}`;
    }

    _toast(msg) {
      const t=document.createElement('div');
      t.style.cssText='position:fixed;bottom:40px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:white;padding:6px 16px;border-radius:8px;font-family:var(--font);font-size:12px;z-index:9999;pointer-events:none;border:0.5px solid rgba(255,255,255,0.08);opacity:0;transition:opacity .3s';
      t.textContent=msg;
      document.body.appendChild(t);
      requestAnimationFrame(()=>t.style.opacity='1');
      setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1200);
    }
  }

  // ================ REGISTRY ================
  class Registry {
    constructor() { this._w = {}; }
    register(n,w) { this._w[n]=w; return this; }
    get(n) { return this._w[n]; }
  }

  return { Registry, ClockWidget, StatsWidget, WeatherWidget, DevicesWidget, QuoteWidget };
})();
