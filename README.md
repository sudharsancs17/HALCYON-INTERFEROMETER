# Halcyon Interferometer: The Reality Breaker

![tests](https://github.com/sudharsancs17/HALCYON-INTERFEROMETER/actions/workflows/test.yml/badge.svg)

A 2D sci-fi laser puzzle platformer in plain HTML, CSS and JavaScript. No engine, no backend, no downloads.

## Folder structure

    HALCYON-INTERFEROMETER/
      index.html          page, menus, HUD, touch buttons
      style.css           neon UI, transitions, mobile layout
      game.js             levels, physics, laser tracing, drawing, sound, saving
      assets/favicon.svg  tab icon (all game art is drawn in code)
      README.md

## Run it in VS Code

1. Clone or download this repository.
2. In VS Code choose File > Open Folder and pick the repository folder.
3. Open Extensions (Ctrl+Shift+X, Cmd+Shift+X on Mac) and install **Live Server**.
4. Right-click `index.html` > **Open with Live Server**.

Without VS Code, double-click `index.html`.

## Play online

Enable GitHub Pages (Settings > Pages > GitHub Actions) and the game deploys on every push to `main`.

## Controls

Move A/D or arrows, jump Space, rotate E or click, slide Q or drag, restart R, pause Esc, hint H.
On touch screens use the on-screen buttons and tap or drag mirrors. Landscape is best.

## Editing levels

Levels are the `LEVELS` array in `game.js`, in tile coordinates on a 32 x 18 grid.
Mirror `k` is its angle in steps of 22.5 degrees.

Progress is saved in the browser's localStorage under `halcyon-save`.

## Testing

`npm test` solves every level with the real physics and laser code.

## Docs

See `docs/` for levels, controls, hazards and laser mechanics.

## License

MIT, see `LICENSE`.
