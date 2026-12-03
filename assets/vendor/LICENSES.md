# Third-party libraries (vendored, minified builds from npm)

| File | Package | Version | Licence |
| --- | --- | --- | --- |
| `gsap.min.js`, `ScrollTrigger.min.js` | gsap | 3.15.1 | GSAP Standard "No Charge" License, https://gsap.com/standard-license |

Update: `npm pack gsap` and copy the same files from `dist/`. GSAP is only downloaded by browsers without CSS scroll timelines (`main.js` loads it on demand). Lenis and Matter.js were removed on 2026-12-03 for speed: native scrolling, and a small pendulum in `main.js` instead of a physics engine.

Display font: Clash Display by Indian Type Foundry, loaded from the Fontshare API (ITF Free Font License 2.0, commercial use allowed). It is not stored in this public repository because the licence forbids redistributing the font files.
