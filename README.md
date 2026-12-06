# Pavan & Sridevi — Wedding Invitation

A responsive, single-page digital wedding invitation for Pavan and Sridevi. The site is built with plain HTML, CSS, and JavaScript and includes an animated entrance, interactive date reveal, live countdown, photo gallery, event details, location map, music, and decorative effects.

## Features

- Video invitation entrance with a loading screen
- Responsive layouts for desktop and mobile devices
- Bride and groom profiles
- Scratch-to-reveal wedding date with keyboard support
- Live countdown to the wedding
- Coverflow photo gallery with drag, keyboard, and lightbox controls
- Wedding function cards and map links
- Embedded Google Maps wedding location
- Optional looping background music
- Falling petals, scroll reveals, confetti, and floating-heart effects
- Reduced-motion support for visitors who prefer fewer animations

## Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts
- Google Maps embed

No framework, package manager, or build step is required.

## Run Locally

Clone or download the project, then serve its root directory with any static web server. For example, with Python installed:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

Serving the project over HTTP is recommended because browser security and autoplay rules can limit local video, audio, and embedded map behavior when `index.html` is opened directly from the file system.

## Project Structure

```text
wedding/
├── assets/                 # Photos, illustrations, video, and music
│   └── raju/               # Couple portraits, gallery photos, and favicon
├── css/
│   └── index.css           # Layout, themes, responsive styles, and animations
├── js/
│   ├── index.js            # JavaScript entry note
│   └── modules/
│       ├── date-reveal.js  # Scratch cards, confetti, and countdown
│       ├── entrance.js     # Loader, intro video, and reveal animations
│       ├── gallery.js      # Coverflow carousel and lightbox
│       ├── music-player.js # Background music controls
│       ├── petals.js       # Decorative falling petals
│       └── smooth-scroll.js# Desktop wheel and anchor scrolling
├── index.html              # Invitation content and page structure
└── README.md
```

## Customize the Invitation

Most invitation content can be updated in `index.html`:

| Content | Where to update |
| --- | --- |
| Couple names and family details | Hero, couple, and footer sections |
| Wedding date | Hero, scratch reveal, countdown `data-countdown`, events, and footer |
| Event names, times, and venues | `#events` section |
| Couple and gallery photos | Image paths in the couple and gallery sections |
| Wedding location | Google Maps iframe URL and map link in `#rsvp` |
| Intro video | `assets/intro video.mp4` or its `<source>` path |
| Background music | `assets/south-song.mp3` or its `<source>` path |
| Colors and typography | `css/index.css` |

When replacing media, either keep the existing filenames or update the matching paths in `index.html` and CSS. Use web-optimized images, video, and audio to keep the invitation quick to load on mobile connections.

## Deployment

The project can be hosted on any static hosting service, including GitHub Pages, Netlify, Vercel, or a traditional web server. Publish the entire project directory so all relative asset paths remain available.

Google Fonts and the embedded map require an internet connection. Audio playback begins only after a visitor interacts with the invitation, in accordance with browser autoplay policies.
