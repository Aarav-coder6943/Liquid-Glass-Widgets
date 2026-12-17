# Liquid Glass Widgets

Desktop widgets for Windows with a macOS Tahoe "Liquid Glass" aesthetic, built with Electron. Shows live system information behind a frosted-glass overlay.


## Screenshots

![Liquid Glass Widgets - widget grid on desktop](docs/screenshots/widgets.png)

## Features

- Translucent, glass-styled widget panels that float above the desktop
- Live system info (CPU, memory, and more) via [`systeminformation`](https://github.com/sebhildebrandt/systeminformation)
- Lightweight renderer: plain HTML/CSS/JS, no framework

## Tech Stack

Electron 33, vanilla JavaScript/CSS, `systeminformation`

## Getting Started

```bash
npm install
```

Run it:

```bash
npm start          # normal launch
npm run dev        # dev mode
```

Or double-click `Launch Widget.bat`.

## Project Layout

```
Widgets/
├── main.js            # Electron main process
├── preload.js         # Preload bridge
├── package.json
├── Launch Widget.bat
└── src/
    ├── index.html     # Widget markup
    ├── css/main.css   # Glass styling
    └── js/
        ├── app.js         # Bootstrap
        ├── widgets.js     # Widget logic
        └── effects.js     # Visual effects
```

## Notes

- Windows-focused; glass/blur effects rely on Electron's window rendering.
- `node_modules/` is not part of version control — run `npm install` after cloning.

---

**About the author:** I'm Aarav, a 15-year-old developer, and this project is one of my self-taught experiments. Found a bug or have an idea? Open an issue — I'd love to hear it.