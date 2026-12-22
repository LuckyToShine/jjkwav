# jjkwav: design bible

Four comedy skits, each a HyperFrames scene (1080 × 1920, 30 fps) whose length is the exact `ffprobe`
duration of its audio track. The audio is Glopsicle's (third-party, gitignored, credited on screen).
The visuals restage each skit with Jujutsu Kaisen characters drawn in Gege Akutami's manga penwork
under a strict two-colour rule, cut across 5 to 6 camera angles on the real Whisper word timings.

Audio first, picture second: every cut, pose snap, lip flap and caption comes from
`./scripts/beats/skit-0N.json`, which was built from Whisper (`whisper-cli`, large-v3-turbo,
`--language en`, word timestamps) and a 30 fps RMS envelope of the normalized track.

## Two visual domains, never mixed

| Domain | Owns | Built from |
| --- | --- | --- |
| **UI chrome: Material 3 Expressive** | obsidian frame, header chips, scalloped stage rim, morphing badge, captions, wavy progress, in-skit cards and signs, the hub | `./assets/m3/` (kit from `kitm3.zip`: `theme/m3-theme.css`, `theme/m3-masks.css`, `lib/m3-shapes.js` = `window.M3Shapes`, `lib/m3-motion.js` = `window.M3Motion`) + `./styles/m3-tokens.css` |
| **Story art: two-tone Gege ink** | everything inside `.jjk-stage` shots | hand-written inline SVG + `./scripts/gege-boil.js` + `./scripts/camera-stage.js` |

BeerCSS is vendored under `./assets/vendor/beercss/` for the kit's own preview pages only. It is never
loaded by a composition: its global `* { position: relative; border-radius: inherit }` and
`svg { fill: currentcolor }` would corrupt the story art.

## Files

| Path | What |
| --- | --- |
| `./index.html` | Root composition `jjkwav`: hub (6 s), then skit-01..04 back to back. Loads every shared script and sheet. |
| `./compositions/hub/hub.html` | M3 Expressive hub card: pill tabs, cast swatches, Claro / Oscuro FAB |
| `./compositions/skit-0N/skit.html` | One skit scene. Owned by exactly one agent. |
| `./styles/m3-tokens.css` | Frame geometry, M3 dark roles, caption and chip styles, Google Sans Flex face |
| `./scripts/gege-boil.js` | `GegeBoil.run` (8 fps boil, seeds 1, 7, 19) and `GegeInk.apply` (taper, hatch, radial, speed paths) |
| `./scripts/camera-stage.js` | `CameraStage.pose / lipflap / blinks / shake / push / dutch / pop / progress` |
| `./scripts/beats/skit-0N.json` | Beat sheet: lines, speakers, words, pauses, loud events, shot list |
| `./scripts/build-beats.mjs` | Rebuilds the beat sheets from `./work/` (Whisper JSON + envelope) |
| `./scripts/check-skit.mjs` | Gate: palette, determinism and structure checks for one skit |
| `./scripts/import-rwav.sh` | Copies or decodes `~/rwav/{1,2,3,4}` into `./assets/audio/` and makes the `-norm.wav` copies |
| `./assets/vendor/gsap/` | GSAP 3.15.0 + MorphSVGPlugin + CustomEase, local |
| `./assets/fonts/` | Google Sans Flex (latin, latin-ext), OFL |

## Frame (shared by all four skits, already in each skeleton)

- Canvas 1080 × 1920, background M3 obsidian `#141218`.
- Header y 64..192: chips `Skit 0N / 04`, the skit subtitle, `Audio: Glopsicle`; the quoted title below.
- Stage: 1000 × 1250 (4:5) at x 40, y 216, with the M3 Expressive wavy top (12 waves) as `clip-path`,
  and a `#4F378B` rim. Every shot draws in a `viewBox="0 0 1000 1250"` SVG.
- Morphing M3 badge at the stage's top-right corner (`#sN-badge-shape`): morph it to a new
  `M3Shapes` name on every cut with `M3Motion.morph(tl, scope, "#sN-badge-shape", name, t, { duration: 0.35 })`.
- Captions y 1500..1728 (title-safe), wavy progress at y 1772.

## Story art rules

### 1. Two colours per character and per object

Every character and every foreground object uses exactly two colours: one light flat fill and one
dark ink of the same hue for every outline, hair block, collar, eye detail, hatch, wrinkle, scar,
lens and speed line. No gradients, no opacity blends that create a new colour, no `#000000`.

The only third value: inside a wide-open shouting or laughing mouth, or a shadow-cast eye socket,
the character's own **mid** (listed below). Teeth stay in the light fill.

Backgrounds: one flat plane colour + one horizon or floor tone + sparse ink hatch lines, in the
skit's set palette, so the characters pop.

| Skit | Who / what | Fill | Ink | Mid (mouth / socket only) |
| --- | --- | --- | --- | --- |
| 01 | GOJO | `#A6DCFF` | `#143A73` | `#5D8BB9` |
| 01 | MEGUMI (baby, 15 yo) | `#AEF5E8` | `#0D4A47` | `#5EA098` |
| 01 | TOJI | `#F2D2A9` | `#5E3614` | `#A8845F` |
| 01 | IJICHI | `#D9CCFF` | `#3B2B6E` | `#8A7CB7` |
| 01 | Divine Dogs | `#C7E8FF` | `#16304F` | |
| 01 | Zenin poker table, cards | `#FFD6B8` | `#6E2E14` | |
| 01 | Dessert tower, wine glass | `#FFB8E0` | `#6E1448` | |
| 01 | Contract card (M3 card) | `#FFF0B5` | `#6B520E` | |
| 01 | Set: café | `#F4EEE6` plane, `#D8CFC2` floor | `#4A4036` | |
| 02 | MAKI | `#B8F5B0` | `#175222` | `#68A469` |
| 02 | NAOBITO | `#FFD5A1` | `#6B3510` | `#B58559` |
| 02 | DAGON | `#FF94A8` | `#6B1228` | `#B55368` |
| 02 | MEGUMI (hair buoy) | `#AEF5E8` | `#0D4A47` | |
| 02 | NANAMI | `#FFF0A8` | `#5C4A0E` | `#AE9D5B` |
| 02 | Rowboat, paddle | `#E9D8C0` | `#4D3A22` | |
| 02 | Shikigami fish curses | `#CFE9F2` | `#1D4E5E` | |
| 02 | Plane | `#E6E6F0` | `#3A3A55` | |
| 02 | Set: sea and sky | `#DDF1F7` sky, `#9FCBDA` sea | `#1F4A5E` | |
| 03 | GETO | `#D4BAFF` | `#36186E` | `#8569B7` |
| 03 | GOJO | `#A6DCFF` | `#143A73` | `#5D8BB9` |
| 03 | SHOKO | `#FFC2D1` | `#6B1D36` | `#B57084` |
| 03 | Diner booth, pancakes, waitress | `#FFE6A8` | `#6B4A10` | |
| 03 | Pendant lamp | `#E0F0FF` | `#243B59` | |
| 03 | Cult followers | `#C9B8E8` | `#2A1B4D` | |
| 03 | Set: diner | `#FFF6E4` wall, `#F1DFC0` floor | `#5A4A30` | |
| 04 | KUSAKABE | `#F5DCA8` | `#5C3B12` | `#A98C5D` |
| 04 | PANDA | `#D6F5E3` | `#18422C` | `#779C88` |
| 04 | JOGO | `#FFB085` | `#6E1F0E` | `#B7684A` |
| 04 | Station stairwell door, ticket window | `#C8D8F0` | `#233554` | |
| 04 | Screams, shockwaves, cursed crowd | `#FFB5C2` | `#6E1428` | |
| 04 | `ALREADY SEARCHED` sign, policy card (M3 cards) | `#FFF0A8` | `#5E490E` | |
| 04 | Set: Shibuya station | `#E4E8EE` wall, `#C9CFD8` floor | `#2E3440` | |

### 2. Gege Akutami penwork in SVG

- **Contours:** sharp, angular, slightly rough. Silhouette strokes 3 to 4.5 px, interior and hatch
  strokes 1.2 to 2.2 px, `stroke-linecap="round" stroke-linejoin="round"`. Prefer polygonal paths
  with a few long straight runs and hard corners over smooth curves; never compass circles for heads.
- **Brush tips:** use `<path data-taper="x y x y …" data-w="4.5" fill="INK">` for strands, lash
  slashes, folds and jaw lines: `GegeInk.apply` turns it into a filled stroke, fat mid-way and
  pointed at the tips (`data-ends="start"` or `"end"` for one-sided).
- **Anatomy:** angular chins and jaw planes, tense necks and collarbones, long sharp fingers
  (hand signs, pointing, grabbing collars, adjusting glasses, holding flask or fork).
- **Eyes:** heavy upper lash slash (tapered), crisp narrow sclera in the fill colour, ink iris ring,
  pinpoint pupil. Shock or menace: pinpoint pupil + radial iris hatch. Fatigue (Nanami, Shoko,
  Megumi, Kusakabe): diagonal under-eye hatches. Sinister or awkward beats: a solid ink *kage*
  shadow slashing across the brow.
- **Dual-mode comedy:** snap between loose comedic sketch panels (dot eyes, `:3` mouths, rubbery
  sweat drops, simplified bodies) and ferocious detailed close-ups (dense cross-hatching
  `data-hatch` at two angles, veins, individual gritted teeth, ink kage, `data-radial` focus lines).
- **Manga SFX:** hand-lettered words (`ゴゴゴ`, `BAM`, `TICK…`, `SCREAM!`) on impact frames, in the
  speaker's ink: `<text class="jjk-sfx">` (Archivo Black) or `class="jjk-sfx-jp"` (Noto Sans JP 900),
  fill = speaker fill, `stroke` = speaker ink 6 to 10 px, skewed or rotated, under the boil filter.
- **Line boil:** wrap each character or prop group in `<g filter="url(#sN-boil)">` (`#sN-boil-hot`
  for panic and fury). The skeleton steps both turbulence seeds through 1, 7, 19 at 8 fps. Keep
  big background planes outside the filter.

Banned: Corporate Memphis (bendy limbless figures, tiny heads on huge bodies, flat pastel blobs
without line, geometric stick figures), lineless shapes, gradients, drop shadows, glows, blur,
`#000` outlines, emoji, stock clip-art faces.

### 3. Camera grammar (5 to 6 angles per skit)

| Angle | Shot | Use |
| --- | --- | --- |
| A | Extreme bird's-eye / top-down establishing | scale, isolation |
| B | Flat 2D side-profile wide | entrances, physical comedy, background gags |
| C | Medium two-shot behind a foreground anchor (table, boat rail, booth, doorframe) across the bottom third | dialogue |
| D | Extreme over-the-shoulder: A's profile, hair and shoulder fill 35 to 40 % of one edge, B reacts opposite | ping-pong dialogue |
| E | Dutch / low-angle looming, 15 to 20° tilt (`CameraStage.dutch`) | fury, menace, unhinged peaks |
| F | Tight solo reaction / overhead punchline insert | deadpan buttons, lore freeze-frame |

The beat sheet's `shots` list is the cut plan: every shot starts on a word boundary from the real
audio. Inside a shot, extra 1-frame pose snaps and inserts may land on any word time in that shot.
Never hold one flat camera across a whole exchange.

## Motion contract (HyperFrames)

- One paused timeline per scene, registered last: `window.__timelines["skit-0N"] = tl`.
- No `requestAnimationFrame`, `setTimeout`, `setInterval`, `Date.now()`, `performance.now()`,
  `Math.random()`, CSS transitions or animations, `repeat: -1`. Randomness = `GegeInk.hash(n, seed)`.
- Hard cuts: each shot is `<div id="sN-shot-XX" class="jjk-shot clip" data-start data-duration
  data-track-index="1">` inside `#sN-stage`, back to back with no gaps or overlaps.
- Pose snaps: `CameraStage.pose(tl, group, name, t)` (children carry `data-p`), i.e. `steps(1)`.
- Lip flap: `CameraStage.lipflap(tl, mouthGroup, words)` with the line's word times from the beat
  sheet (12 fps; mouth children `data-p="closed|mid|open"`). Only the speaking character flaps.
- Micro-shake on shouts: `CameraStage.shake(tl, camG, t, dur)` (3 px, 12 fps).
- Camera moves: `CameraStage.push` / `CameraStage.dutch` on a `<g>` inside the shot SVG, never on the
  `.clip` itself. Use `fromTo` / `set`, never `from`. No CSS `transform` on anything GSAP moves.
- Captions: one per line, written in the HTML, same lane, no overlaps:

```html
<div id="s2-cap-07" class="jjk-cap clip shout" data-start="27.56" data-duration="1.96" data-track-index="2"
     style="--fill: #B8F5B0; --ink: #175222"><span class="who">Maki</span><div class="line">It's the ocean! It is that deep!</div></div>
```

  Class `shout` (ALL CAPS) on yelled lines, `deadpan` (lowercase) on flat delivery, `(laughs)`-style
  parentheticals in `<span class="paren">`. Text = the beat sheet's `caption`, word for word.
- Ids are unique across the assembled page: prefix everything `sN-`.

## Checks before a skit is done

```bash
node ~/.claude/skills/hyperframes/scripts/plugin-cli.mjs lint
node ~/.claude/skills/hyperframes/scripts/plugin-cli.mjs check --json
node ./scripts/check-skit.mjs 0N
node ~/.claude/skills/hyperframes/scripts/plugin-cli.mjs snapshot --composition skit-0N --frames 12
```

Look at the snapshots: likeness, two-colour compliance, readable captions, every angle present.
