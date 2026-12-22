# jjkwav

Four short comedy skits restaged with Jujutsu Kaisen characters in two-colour manga ink, built as
[HyperFrames](https://hyperframes.heygen.com) compositions (1080 × 1920, 30 fps) and framed by a
Material 3 Expressive UI. Each skit is exactly as long as its audio track, and every cut, pose
snap, lip flap and caption is placed from local Whisper word timings.

| Skit | Audio | Length |
| --- | --- | --- |
| 01 "Beefing with a one-year-old": Gojo meets Megumi | `1.wav` | 67.056327 s |
| 02 "The nonchalant friend.": Dagon's beach | `2.wav` | 62.615510 s |
| 03 "That one friend that's just kind of evil.": Geto's third year | `3.wav` | 77.505306 s |
| 04 "No, after you! (I insist)": Kusakabe at the stairs | `4.wav` | 65.384490 s |

The voices are by **Glopsicle** (TikTok). That audio is third-party, so it is **not in this
repository**: `assets/audio/*.wav` is gitignored. The fan art is unofficial; Jujutsu Kaisen belongs
to Gege Akutami / Shueisha.

## Add the audio on a fresh clone

Put the four tracks in `~/rwav/` as `1.wav` … `4.wav` (or `1.mp3` … `4.mp3`), then:

```bash
./scripts/import-rwav.sh            # or RWAV_DIR=/path/to/tracks ./scripts/import-rwav.sh
```

It copies or decodes them to `./assets/audio/N.wav` and writes the loudness-normalized
`./assets/audio/N-norm.wav` copies the skits play.

## Preview

```bash
node ~/.claude/skills/hyperframes/scripts/plugin-cli.mjs preview
```

`index.html` is the root reel: the M3 hub card, then the four skits back to back. Each skit is its
own scene in `compositions/skit-0N/skit.html`. Nothing loads from a CDN: GSAP, the M3 kit and the
fonts are vendored under `assets/`.

## Layout

- `design.md`: the art and motion bible (two-colour palettes, Gege penwork, camera angles A to F, checks)
- `scripts/beats/skit-0N.json`: beat sheets (lines, speakers, word times, pauses, loud events, shot plan)
- `scripts/build-beats.mjs`: rebuilds them from local Whisper output in `work/` (gitignored)
- `scripts/check-skit.mjs`: palette, determinism and structure gate for one skit
- `scripts/gege-boil.js`, `scripts/camera-stage.js`: shared ink and camera helpers
- `styles/m3-tokens.css`, `assets/m3/`: Material 3 Expressive chrome and the kit it comes from
