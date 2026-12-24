# Void Network: Standalone

A game library in one HTML file. Search, browse and launch 1,752 browser games, with no build step and nothing to install.

![The game library, showing categories and a grid of game covers](docs/screenshot.webp)

## Features

- **Search that forgives you.** Handles typos (`minecarft`), abbreviations (`fnaf`, `btd`, `gta`) and missing punctuation (`agario`).
- **16 categories**, from Escape rooms to Retro.
- **Favourites and Continue playing**, saved in your browser. No account.
- **Random** picks from whatever you're looking at, so it also works as "random horror game".
- **Sort** by plays or likes, when the game server provides those numbers.
- **Works on phones**, and by keyboard: `/` to search, `Enter` to jump to the first result, `Esc` to clear.

## Run it

Open `index.html` in a browser. That's enough: the game list and covers come from a CDN.

To use the files in this folder instead, serve it:

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>.

To put it online, upload the repo to any static host, such as GitHub Pages, Netlify or Cloudflare Pages. There is no build command, and the output folder is the repo root.

## How it works

This repo is the **library**, not the games. Clicking a game sends you to a separate game server, which hosts the files and the player page.

| From this repo | From the game server |
| --- | --- |
| The page, search, categories and favourites | The games and the page that runs them |
| The game list (`gg.js`) | Ratings, play counts and the popular list |
| About 1,000 covers | About 600 more covers, plus the footer and settings |

If the server is down, the library still loads and shows a warning, but games won't open.

The game list is loaded from the first of these that works:

1. `gg.js` next to `index.html`
2. This repo's `main` branch, through jsDelivr
3. The original project's copy, through jsDelivr

jsDelivr caches files, so a change pushed to `main` can take a while to show up there.

## Add a game

Add an entry to the list in `gg.js`:

```js
{
    title: "My Game",
    imgSrc: "/img/gameimg/mygame.png",
    link: LocalGameEncoder.createEncodedLink("/local games/mygame/index.html")
},
```

Put the cover in `img/gameimg/`. A 4:3 image fits best. The game itself has to exist on the game server at the path in `link`.

Then check your work:

```bash
node tools/check-catalog.mjs
```

It reports missing fields, missing covers and duplicate links.

Entries appear under **Featured** in the order they're listed, so put the best ones near the top. Categories are guessed from titles. If a game lands in the wrong one, edit `CATEGORIES` in `index.html`.

## Settings

Look for `CONFIG` in `index.html`:

| Setting | What it does |
| --- | --- |
| `catalogs` | Where to look for `gg.js`, in order |
| `analyticsId` | Google Analytics ID, or `''` for none |

> **Forking this?** The analytics ID came with the original project. Replace it or turn it off, otherwise your visitor stats go to that account.

The game server's own scripts (footer, settings, popups, visit tracking) are loaded at the bottom of `index.html`. Remove a line there to drop one.

## Tools

These need [Node.js](https://nodejs.org) 18 or newer.

| Command | What it does |
| --- | --- |
| `node tools/check-catalog.mjs` | Checks `gg.js` for mistakes |
| `node tools/set-backend.mjs https://your-server.example` | Switches to a different game server |
| `node tools/make-thumbs.mjs` | Makes small versions of large covers (run `npm install --no-save sharp` first) |

## Files

```
index.html       The whole app: page, styles and code
gg.js            The game list
img/gameimg/     Original covers
img/thumbs/      Small versions of the large covers
tools/           Maintenance scripts
```

## Credits

Forked from [VoidNetworkOnTop/VoidStandalone](https://github.com/VoidNetworkOnTop/VoidStandalone). Games and cover art belong to their creators. The original project doesn't include a license, so ask its author before reusing the code elsewhere.
