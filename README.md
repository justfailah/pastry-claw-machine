# Pastry Claw Machine

A pixel-inspired browser game made for my partner. Collect pastries, activate power-ups and unlock five personalized rewards before the round ends.

## Gameplay

- Start a 90-second round from the welcome screen.
- Move the claw with the arrow keys or on-screen directional controls.
- Press Space or use the on-screen drop button to grab an item.
- Collect pastries to build combo multipliers. Golden pastries award bonus points.
- Avoid the chilli which deducts one point and resets the combo.
- Collect power-ups for one point each and activate their effects for 10 seconds.

## Technology

- Svelte 5 for the interface
- Vite 8 for development and production builds
- JavaScript ES modules and object-oriented game classes
- CSS and SVG for the responsive pixel-inspired design
- Browser `localStorage` for leaderboard entries

## Run locally

Install Node.js and npm, then run these commands from the project directory.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Production build

```bash
npm run build
npm run preview
```

The build output is generated in `dist/`. The preview command serves the production build locally.

## Project structure

```text
Assets/                  Game artwork and reward images
src/
  App.svelte             Application layout
  main.js                Svelte entry point and stylesheet imports
  machine.js             Game lifecycle adapter
  components/            Svelte views for the machine and panels
  game/
    Game.js              Round flow and collectible spawning
    WorldObject.js       Shared positioning and movement
    Prize.js             Shared collectible behavior
    Pastry.js            Standard pastry
    GoldenPastry.js      Bonus pastry
    Chilli.js            Negative collectible
    PowerUp.js           Power-up artwork and definitions
    Button.js            Pointer controls
    KeyboardControls.js  Keyboard controls
    ScoreManager.js      Points and combos
    Leaderboard.js       Local score storage and display
    PrizeUnbox.js        Reward tiers and dialogs
    GameEffects.js       Collection feedback
    geometry.js          Positioning and collision helpers
    *.css                Game and panel styles
```

## Leaderboard storage

Scores are saved in the current browser. The leaderboard is local to that browser and does not sync across devices.
