# Road Rush NEON

Dark neon night-city racing game (Three.js r128, plain HTML/CSS/JS) with an Android wrapper (Capacitor).

## Modes
- **Open World** – downtown, industrial, suburbs and highway; every car unlocked; switch cars on the fly (Q/E or the ⟲ ⟳ buttons).
- **Career** – street races, drag races and drift challenges. Win to earn cash and REP; REP + cash unlock faster cars; engine / tyre / nitro upgrades.

## Controls
W A S D / arrows = drive, Space = handbrake (drift), Shift or N = nitro. On phones use the on-screen buttons.

## Run in browser
    npm run serve       # then open http://localhost:8080

## Build the APK (GitHub Actions)
1. Create a GitHub repo and push this folder to `main`.
2. Open the **Actions** tab, wait for "Android APK Build", download the `road-rush-neon-debug-apk` artifact.
   (You can also start it by hand with *Run workflow*.)

## Build the APK locally
    npm install
    npx cap add android
    npx cap sync android
    cd android && ./gradlew assembleDebug
    # APK: android/app/build/outputs/apk/debug/app-debug.apk

## Structure
    www/index.html          entry
    www/css/style.css       UI
    www/js/config.js        cars, parts, events, map constants
    www/js/car.js           car models + reflective paint
    www/js/fx.js            renderer, bloom, motion blur, reflections, shadows
    www/js/city.js, zones.js  procedural city + zones
    www/js/physics.js       driving, collisions, drift, smoke, engine sound
    www/js/career.js        street / drag / drift events
    www/js/ui.js, main.js   screens, HUD, loop
    www/lib/                Three.js r128 + post-processing (bundled, works offline)


## Flat layout (tablet upload)
All files sit in the repo root. The workflow copies index.html, style.css and *.js into www/ before building.
