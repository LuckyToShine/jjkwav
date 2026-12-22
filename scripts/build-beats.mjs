#!/usr/bin/env node
/* Rebuild ./scripts/beats/skit-0N.json from the local Whisper output and audio envelope:
     ./work/transcripts/N-full.json   whisper-cli -ojf (segments)
     ./work/transcripts/N-words.json  whisper-cli -ml 1 -sow -oj (one word per segment)
     ./work/N-env.txt                 ffmpeg astats RMS per 1/30 s of N-norm.wav
   The PLANS below are the human part: who says each Whisper segment, how it is captioned,
   and where each camera angle cuts. Cuts land 2 frames before the line they open.
   Usage: node ./scripts/build-beats.mjs [1 2 3 4] */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FPS = 30;
const fr = (t) => Math.round(t * FPS) / FPS;
const r3 = (t) => Math.round(t * 1000) / 1000;

const DUR = { 1: 67.056327, 2: 62.61551, 3: 77.505306, 4: 65.38449 };
const TAG = { name: "Glopsicle", fill: "#D0BCFF", ink: "#381E72" };

/* lines: [segment indices, speaker, style ("" | "shout" | "deadpan"), caption override]
   shots: [Whisper segment index or {t: seconds}, angle, what the camera sees] */
const PLANS = {
  1: {
    title: "Beefing with a one-year-old",
    sub: "Gojo meets Megumi",
    cast: {
      TOJI: { name: "Toji", fill: "#F2D2A9", ink: "#5E3614" },
      GOJO: { name: "Gojo", fill: "#A6DCFF", ink: "#143A73" },
      MEGUMI: { name: "Megumi", fill: "#AEF5E8", ink: "#0D4A47" },
      IJICHI: { name: "Ijichi", fill: "#D9CCFF", ink: "#3B2B6E" },
    },
    lines: [
      [[0], "TOJI", ""], [[1], "GOJO", ""], [[2], "TOJI", "deadpan"],
      [[3], "MEGUMI", "deadpan"], [[4], "GOJO", ""], [[5], "MEGUMI", "deadpan"], [[6], "GOJO", ""],
      [[7], "MEGUMI", ""], [[8], "GOJO", ""], [[9], "MEGUMI", ""], [[10], "GOJO", ""],
      [[11], "MEGUMI", ""], [[12], "MEGUMI", "", "A, B, C, D, E, F, G, 1, 2, skip a few, 99, 100… BOOM!"],
      [[13], "GOJO", ""], [[14], "MEGUMI", "shout"], [[15], "MEGUMI", "deadpan"],
      [[16], "IJICHI", ""], [[17], "MEGUMI", ""], [[18, 19], "MEGUMI", "", "I think I'll have… a salad?"],
      [[20], "GOJO", ""], [[21], "IJICHI", ""], [[22], "MEGUMI", "shout"], [[23], "MEGUMI", ""],
      [[24], "IJICHI", ""], [[25], "GOJO", ""], [[26], "MEGUMI", "deadpan"],
      [[27], "MEGUMI", ""], [[28], "GOJO", ""], [[29], "MEGUMI", "deadpan"],
      [[30], "MEGUMI", "", "I think I'm gonna… I think I'm gonna…"], [[31], "GOJO", ""],
      [[32], "GOJO", "shout"], [[33], "MEGUMI", "deadpan"], [[34], "TAG", "", "(Glopsicle!)"],
    ],
    shots: [
      [0, "B", "Side-profile wide, café: Toji dumps tiny Megumi on Gojo's table and strolls off waving a racetrack slip"],
      [3, "C", "Medium two-shot behind the café table: baby Megumi deadpan, Gojo smug"],
      [4, "D", "OTS past Megumi's spiky hair: Gojo's round sunglasses slide down, shocked Six Eyes"],
      [5, "F", "Tight solo: Megumi deadpan, birthday tomorrow"],
      [6, "D", "OTS past Gojo's shoulder and hair: Megumi tiny and unbothered"],
      [7, "E", "Low-angle table shot looking up at Megumi: a Divine Dog pops out from under the tablecloth per brag"],
      [12, "E", "Low-angle push-in: each counted number summons another jagged ink Divine Dog; BOOM"],
      [13, "A", "Bird's-eye flashback: Toji betting baby Megumi at a Zenin poker table"],
      [14, "E", "Dutch angle: Megumi's ferocious manga close-up, gritted teeth, focus lines"],
      [15, "F", "Extreme close-up: Megumi's eye, 'I still remember the womb'"],
      [16, "B", "Side-profile wide: Ijichi arrives at the table and bows"],
      [17, "C", "Medium two-shot: Megumi orders for 'mommy' and himself, Ijichi writes solemnly"],
      [20, "D", "OTS past Ijichi's shoulder: Gojo suggests a lemon"],
      [21, "C", "Two-shot: Ijichi bows deep in respect to the toddler"],
      [23, "F", "Tight solo: Megumi, smug, demands the wine list"],
      [24, "B", "Side-profile wide: Ijichi hurries off; Gojo stacks absurd parfaits"],
      [25, "D", "OTS past Megumi holding a wine glass: Gojo objects"],
      [26, "F", "Tight solo: Megumi, wine glass, 'narc'"],
      [27, "E", "Dutch push-in: Megumi slides the M3 contract card CHILD SUPPORT (JUJUTSU HIGH) $500/mo"],
      [28, "C", "Two-shot: Gojo refuses"],
      [29, "F", "Tight solo: Megumi's lip quivers"],
      [31, "A", "Bird's-eye restaurant: Megumi wails, every diner silhouette glares at Gojo"],
      [33, "F", "Tight solo: Megumi calmly pockets the cash"],
      [34, "F", "Final freeze, present day: 15-year-old Megumi holds out an open hand; Gojo pays, deadpan"],
    ],
  },
  2: {
    title: "The nonchalant friend.",
    sub: "Dagon's beach",
    cast: {
      MAKI: { name: "Maki", fill: "#B8F5B0", ink: "#175222" },
      NAOBITO: { name: "Naobito", fill: "#FFD5A1", ink: "#6B3510" },
    },
    lines: [
      [[0], "MAKI", "shout"], [[1], "MAKI", "shout"], [[2], "NAOBITO", "deadpan"], [[3], "MAKI", "shout"],
      [[4], "NAOBITO", "deadpan"], [[5], "NAOBITO", "deadpan"], [[6], "NAOBITO", ""],
      [[7], "MAKI", "shout"], [[8], "MAKI", "shout"], [[9], "NAOBITO", "deadpan"],
      [[10], "NAOBITO", ""], [[11], "MAKI", ""], [[12], "MAKI", ""],
      [[13], "NAOBITO", "", "Oh, that thing was poking me while I slept, so I think…"], [[14], "MAKI", "shout"],
      [[15], "NAOBITO", "deadpan"], [[16], "NAOBITO", ""], [[17], "MAKI", "shout"],
      [[18], "NAOBITO", ""], [[19], "MAKI", "shout"], [[20], "NAOBITO", ""], [[21], "MAKI", ""],
      [[22], "NAOBITO", ""], [[23], "MAKI", ""], [[24], "NAOBITO", "", "Boy, shut the hell up and let me sleep."],
      [[25], "MAKI", "shout"], [[26], "NAOBITO", ""], [[27], "MAKI", ""],
      [[28], "MAKI", "shout", "Wait, hey! Hey, plane! Hey! Hey! Down here!"],
      [[29], "NAOBITO", ""], [[30], "NAOBITO", "deadpan"], [[31], "NAOBITO", "deadpan"],
      [[32], "TAG", "", "(Glopsicle!)"],
    ],
    shots: [
      [0, "A", "Bird's-eye: a tiny rowboat alone on an endless flat sea, Maki shaking Naobito awake, 2-tone shikigami fish curses circling"],
      [2, "C", "Medium two-shot behind the boat's gunwale (bottom third): Naobito flat on his back, Maki frantic"],
      [7, "E", "Dutch low angle: Maki looming, furious hatching, 'NO, YOU TOOL!'"],
      [9, "B", "Side-profile wide: the boat on the horizon line; Naobito lies back sipping his gourd flask"],
      [12, "D", "OTS past Maki's ponytail and glasses: Naobito explains the paddle"],
      [14, "F", "Tight solo: Maki, pinpoint pupils"],
      [15, "F", "Tight solo: Naobito, squinted and unbothered, the paddle sinking behind him"],
      [16, "C", "Two-shot behind the gunwale: Maki shaking him by the haori"],
      [18, "A", "Bird's-eye: Naobito floats serenely on his back sipping his flask while the fish curses circle"],
      [19, "E", "Dutch whip-pan diving below the boat: endless flat abyss, Dagon waves politely from the sea floor"],
      [20, "C", "Two-shot behind the gunwale: Naobito calls it corny, Maki scans the horizon"],
      [22, "D", "OTS past Naobito's lazily pointing finger: a spiky shape tears through a cracked domain hole in the horizon: Megumi's hair, the 'buoy'"],
      [24, "F", "Tight solo: Naobito closes his eyes"],
      [25, "E", "Extreme tight two-shot, Dutch: Maki grabs Naobito's collar; behind them Dagon calmly ties on a dinner napkin"],
      [26, "C", "Two-shot behind the gunwale: 'Biggie Two Scoops'"],
      [28, "B", "Side-profile wide: Maki stands in the boat waving both arms at a tiny plane"],
      [29, "D", "OTS past Maki: Naobito, embarrassed for her"],
      [31, "F", "Final freeze: Nanami, waist-deep in the ocean, checks his wristwatch: insert 6:01 PM (overtime)"],
    ],
  },
  3: {
    title: "That one friend that's just kind of evil.",
    sub: "Geto's third year",
    cast: {
      GOJO: { name: "Gojo", fill: "#A6DCFF", ink: "#143A73" },
      GETO: { name: "Geto", fill: "#D4BAFF", ink: "#36186E" },
      SHOKO: { name: "Shoko", fill: "#FFC2D1", ink: "#6B1D36" },
      WAITRESS: { name: "Waitress", fill: "#FFE6A8", ink: "#6B4A10" },
    },
    /* 6.5-25 s and 55 s-end were re-transcribed as slices: their word times are cleaner */
    wordSources: [["3-words", 0, 0, 6.5], ["3-mid-words", 6.5, 6.5, 24.8], ["3-words", 0, 24.8, 55], ["3-tail-words", 55, 55, 78]],
    lines: [
      { t: [0.0, 3.04], who: "GOJO", caption: "And then I told him, I said, “You can tune a piano, but you can't tune a fish.”" },
      { t: [3.1, 7.3], who: "GETO", laugh: true, caption: "(an unsettling laugh)" },
      { t: [7.44, 8.64], who: "GOJO", caption: "What the hell was that?" },
      { t: [8.7, 9.96], who: "GETO", caption: "Whatever do you mean?" },
      { t: [10.38, 12.5], who: "GETO", caption: "Your tale was humorous." },
      { t: [12.6, 14.2], who: "GETO", laugh: true, caption: "(chuckles)" },
      { t: [14.34, 18.06], who: "GOJO", caption: "Okay, um, Brittany and I have noticed you've been acting a little…" },
      { t: [18.06, 18.56], who: "GETO", caption: "Yes?" },
      { t: [18.92, 19.92], who: "GOJO", caption: "…strange lately." },
      { t: [20.12, 21.6], who: "GETO", caption: "Hmm, how so?" },
      { t: [21.98, 23.24], who: "SHOKO", style: "deadpan", caption: "It's the laugh, mostly. The laugh." },
      { t: [23.4, 24.66], who: "GOJO", caption: "Yeah, and sometimes you say things weirdly." },
      { t: [24.92, 26.1], who: "GETO", caption: "Simply preposterous." },
      { t: [26.1, 29.11], who: "SHOKO", style: "deadpan", caption: "Yeah, like that. Real people don't talk like that." },
      { t: [29.11, 32.24], who: "GETO", caption: "Surely you suffer from delusion, my friend." },
      { t: [32.24, 34.25], who: "SHOKO", caption: "When did you order wine, Devon?" },
      { t: [34.25, 37.86], who: "SHOKO", caption: "It's 9 a.m. We're having breakfast and you're drinking red wine." },
      { t: [37.86, 40.5], who: "GOJO", caption: "You ordered an eggs Benedict like 10 minutes ago." },
      { t: [40.5, 42.0], who: "GETO", caption: "Oh, never you mind, mortal." },
      { t: [42.0, 42.64], who: "GOJO", style: "shout", caption: "Mortal? What?" },
      { t: [42.64, 46.2], who: "SHOKO", caption: "We're worried you're turning into some sort of evil king, or wizard, or vampire." },
      { t: [46.2, 49.87], who: "SHOKO", style: "deadpan", caption: "I'm not really sure what genre you're going for." },
      { t: [49.87, 51.87], who: "GETO", caption: "I get tired of this one." },
      { t: [51.87, 56.62], who: "GETO", style: "shout", caption: "Guard! Seize this proletarian and have him hanged in the town square!" },
      { t: [57.44, 57.76], who: "GETO", style: "shout", caption: "Guard!" },
      { t: [57.76, 59.5], who: "GOJO", caption: "What the hell are you talking about?" },
      { t: [64.5, 65.78], who: "WAITRESS", caption: "Here's your eggs Benedict, hon." },
      { t: [65.89, 67.84], who: "GETO", caption: "Hmm… exquisite." },
      { t: [70.68, 71.52], who: "SHOKO", style: "deadpan", caption: "Okay." },
      { t: [71.62, 72.82], who: "TAG", caption: "(Glopsicle!)" },
      { t: [72.85, 75.4], who: "GETO", laugh: true, caption: "(the laugh, years later)" },
    ],
    shots: [
      [0, "B", "Side-profile wide: sunny diner booth, school uniforms, pancake stacks, all three smiling; Gojo tells the piano/fish joke"],
      [{ line: 1 }, "F", "Hard snap to tight solo: Geto's bang drops across his face, ink kage slashes his eyes, the pendant lamp clicks out"],
      [{ line: 2 }, "C", "Medium two-shot behind the booth table (pancakes across the bottom third): Gojo recoils"],
      [{ line: 3 }, "D", "OTS past Gojo's hair: Geto, serene, too polite"],
      [{ line: 6 }, "C", "Two-shot: Gojo and Shoko stage an intervention"],
      [{ line: 7 }, "F", "Snap tight solo: Geto, 'Yes?'"],
      [{ line: 8 }, "D", "OTS past Geto's long bang and ear gauge: Gojo and Shoko explain"],
      [{ line: 12 }, "E", "Dutch low angle: Geto, hair now loose and wild, 'Simply preposterous'"],
      [{ line: 13 }, "C", "Two-shot: Shoko deadpan, cigarette smoke curl"],
      [{ line: 14 }, "E", "Dutch: Geto now in monk kesa robes"],
      [{ line: 15 }, "D", "OTS past Shoko's bob: Geto swirling red wine at breakfast"],
      [{ line: 17 }, "A", "Bird's-eye of the table: pancakes, the wine glass, an empty plate where the eggs Benedict should be"],
      [{ line: 18 }, "E", "Low angle: a silent cult congregation now fills the booth behind Geto"],
      [{ line: 19 }, "F", "Tight solo: Gojo, sweat drop, 'Mortal?'"],
      [{ line: 20 }, "C", "Two-shot: Shoko lists the genres, Gojo nods"],
      [{ line: 22 }, "D", "OTS past Gojo's shoulder: Geto rises"],
      [{ line: 23 }, "E", "Manic cross-hatched manga close-up: Geto, 'GUARD! SEIZE THIS PROLETARIAN'"],
      [{ line: 24 }, "B", "Side-profile wide: Geto stands on the booth seat pointing; the cultists stand"],
      [{ t: 59.5 }, "C", "Deadpan two-shot in silence: Gojo and Shoko glance sideways at each other with dot eyes, then go back to chewing pancakes"],
      [{ line: 26 }, "B", "Side-profile wide: the waitress sets down the eggs Benedict"],
      [{ line: 27 }, "F", "Tight solo: Geto tastes it, 'exquisite'"],
      [{ line: 28 }, "C", "Two-shot: Shoko, 'Okay.'"],
      [{ line: 30 }, "F", "Years later, same booth: Geto laughs again; tight zoom reveals the stitches across his forehead"],
      [{ t: 75.5 }, "F", "Final insert: Gojo's hand; his fork drops in the silence"],
    ],
  },
  4: {
    title: "No, after you! (I insist)",
    sub: "Kusakabe at the stairs",
    cast: {
      KUSAKABE: { name: "Kusakabe", fill: "#F5DCA8", ink: "#5C3B12" },
      PANDA: { name: "Panda", fill: "#D6F5E3", ink: "#18422C" },
      JOGO: { name: "Jogo", fill: "#FFB085", ink: "#6E1F0E" },
      CROWD: { name: "Cursed crowd", fill: "#FFB5C2", ink: "#6E1428" },
    },
    lines: [
      { t: [0.08, 2.22], who: "KUSAKABE", caption: "Oh, sorry. Here, after you." },
      { t: [2.22, 2.86], who: "PANDA", caption: "Hey, thanks." },
      { t: [3.38, 3.88], who: "CROWD", caption: "Thank you." },
      { t: [3.9, 4.44], who: "JOGO", caption: "Thanks, boss." },
      { t: [4.62, 5.72], who: "KUSAKABE", caption: "Yeah, no problem. After you." },
      { t: [5.84, 6.5], who: "PANDA", caption: "Hey, thanks, man." },
      { t: [6.62, 7.74], who: "KUSAKABE", caption: "No problem. After you." },
      { t: [8.54, 9.34], who: "CROWD", caption: "Thanks so much." },
      { t: [9.48, 10.28], who: "KUSAKABE", style: "deadpan", caption: "Yeah, yeah, yeah, uh-huh." },
      { t: [11.96, 12.68], who: "KUSAKABE", style: "deadpan", caption: "Oh, man." },
      { t: [13.78, 16.36], who: "KUSAKABE", style: "shout", caption: "Oh, come on! How did you even get in there?" },
      { t: [16.84, 19.56], who: "PANDA", caption: "Oh. Yeah, yeah." },
      { t: [21.62, 23.12], who: "KUSAKABE", caption: "Thanks for the help, man." },
      { t: [23.2, 24.0], who: "PANDA", style: "deadpan", caption: "Yeah, whatever. Bye." },
      { t: [24.4, 25.9], who: "KUSAKABE", caption: "Excuse me. Coming through." },
      { t: [25.9, 27.78], who: "JOGO", caption: "What? What?" },
      { t: [27.78, 28.7], who: "KUSAKABE", caption: "Did you pay for the whole row?" },
      { t: [29.08, 30.94], who: "JOGO", caption: "Ho-ho! Funny guy, huh?" },
      { t: [31.24, 33.34], who: "JOGO", caption: "Hey, Mr. Comedian, I got a joke for you." },
      { t: [33.54, 34.44], who: "JOGO", style: "shout", caption: "Here comes a punchline." },
      { t: [34.66, 36.14], who: "JOGO", caption: "Oh! Ha-ha!" },
      { t: [36.42, 38.18], who: "JOGO", caption: "Bye-da-bye! See ya, chump." },
      { t: [40.66, 44.32], who: "KUSAKABE", caption: "Hi. I have a ticket for a 6 p.m. screening of Who Gives a Ship?" },
      { t: [45.44, 48.02], who: "PANDA", caption: "Sorry, that screening ended four hours ago." },
      { t: [48.84, 49.96], who: "PANDA", caption: "Are you crying?" },
      { t: [50.92, 51.84], who: "KUSAKABE", style: "deadpan", caption: "Maybe a little." },
      { t: [52.34, 57.24], who: "PANDA", caption: "Sorry, but we have a strict zero-tolerance policy against whining and/or pouting." },
      { t: [57.64, 58.84], who: "PANDA", caption: "I'll have to ask you to leave." },
      { t: [60.0, 61.08], who: "JOGO", caption: "Oh! Ha-ha-ha!" },
      { t: [61.24, 62.04], who: "KUSAKABE", caption: "Sorry, after—" },
      { t: [62.04, 63.58], who: "JOGO", caption: "Shh! Just… just shut up." },
      { t: [63.84, 64.38], who: "TAG", caption: "(Glopsicle!)" },
    ],
    shots: [
      [0, "B", "Side-profile wide: Shibuya Station basement stairwell door; Kusakabe bows deep holding it open; Panda strolls through; jagged manga screams erupt from the dark stairs below"],
      [{ line: 2 }, "D", "OTS past Kusakabe's shoulder: a cursed-crowd silhouette squeezes past"],
      [{ line: 3 }, "D", "Reverse OTS past Jogo's volcano head: Jogo tips his head politely, 'Thanks, boss'"],
      [{ line: 4 }, "C", "Two-shot through the doorframe (bottom third): Kusakabe, customer-service smile, sweat"],
      [{ line: 5 }, "D", "OTS: Panda AGAIN (loop gag), screams below louder"],
      [{ line: 6 }, "C", "Two-shot through the doorframe: the stream keeps coming; red-ink shockwaves rising"],
      [{ line: 7 }, "D", "OTS: another crowd silhouette; shockwaves now flood the stairwell"],
      [{ line: 8 }, "F", "Tight solo: Kusakabe, dead dot eyes, 'uh-huh'"],
      [{ line: 9 }, "A", "Bird's-eye down the stairwell: Kusakabe finally steps in; the passage is jammed"],
      [{ line: 10 }, "E", "Dutch low angle: Kusakabe furious, veins, gritted polite smile: Panda is wedged in a ticket gate"],
      [{ line: 11 }, "F", "Tight solo: Panda wedged, sheepish sweat; Kusakabe's hands haul him out"],
      [{ line: 12 }, "C", "Two-shot: freed Panda walks off without looking back"],
      [{ line: 14 }, "B", "Side-profile wide: platform bench; Jogo sprawled across the whole row"],
      [{ line: 15 }, "D", "OTS past Jogo's smoking crater head: Kusakabe, 'Did you pay for the whole row?'"],
      [{ line: 17 }, "E", "Low-angle looming: Jogo rises, ringed cyclops eye, jagged grin, ゴゴゴ"],
      [{ line: 20 }, "F", "Impact insert: fiery punch, BAM, radial focus lines"],
      [{ line: 21 }, "B", "Side-profile wide: Kusakabe flies up the stairs; Jogo waves 'bye-da-bye'"],
      [{ line: 22 }, "C", "Two-shot through the ticket window: singed Kusakabe shows his ticket to Panda in a station cap"],
      [{ line: 23 }, "D", "OTS past Kusakabe: Panda, 'ended four hours ago'"],
      [{ line: 24 }, "F", "Tight solo: Kusakabe, one tear"],
      [{ line: 26 }, "E", "Dutch: Panda looms with an M3 policy card: ZERO TOLERANCE, WHINING AND/OR POUTING"],
      [{ line: 28 }, "B", "Side-profile wide: Jogo strolls up out of the inferno, laughing; Kusakabe reflexively holds the door"],
      [{ line: 30 }, "F", "Tight solo: Jogo, 'Shh!', walks out"],
      [{ line: 31 }, "F", "Final freeze, overhead door insert: Kusakabe tapes an M3 sign on the closed door: ALREADY SEARCHED"],
    ],
  },
};

function readWords(file, offset) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, `work/transcripts/${file}.json`), "utf8"))
    .transcription.map((w) => ({ w: w.text.trim(), s: w.offsets.from / 1000 + offset, e: w.offsets.to / 1000 + offset }))
    .filter((w) => w.w && /[\p{L}\p{N}]/u.test(w.w));
}

/* plan.wordSources: [file, offset, from, to] windows when a re-transcribed slice aligns better */
function load(n, plan) {
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, `work/transcripts/${n}-full.json`), "utf8")).transcription;
  const segs = full.map((s) => ({ s: s.offsets.from / 1000, e: s.offsets.to / 1000, text: s.text.trim() }));
  const sources = plan.wordSources || [[`${n}-words`, 0, 0, Infinity]];
  const words = sources.flatMap(([file, off, from, to]) => readWords(file, off).filter((w) => w.s >= from && w.s < to));
  const env = [...fs.readFileSync(path.join(ROOT, `work/${n}-env.txt`), "utf8").matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) =>
    m[1] === "-inf" ? -120 : Number(m[1]),
  );
  return { segs, words, env };
}

/* envelope local maxima inside [s, e] -> ~0.14 s "ha" syllables */
function pulses(env, s, e) {
  const out = [];
  for (let f = Math.ceil(s * FPS) + 1; f < Math.floor(e * FPS) - 1 && f < env.length - 1; f++) {
    if (env[f] > -26 && env[f] >= env[f - 1] && env[f] > env[f + 1] && (!out.length || f / FPS - out[out.length - 1].s > 0.16)) {
      out.push({ w: "ha", s: f / FPS - 0.05, e: f / FPS + 0.09 });
    }
  }
  return out;
}

function build(n) {
  const plan = PLANS[n];
  if (!plan) return console.log(`skit-0${n}: no plan yet, skipped`);
  const { segs, words, env } = load(n, plan);
  const dur = DUR[n];
  const cast = { ...plan.cast, TAG };

  /* a line is [segment indices, who, style, caption] or {t: [start, end], who, style, caption};
     lines with no words (laughs, wails) get pseudo-syllables from envelope peaks for the lip flap */
  const lines = plan.lines.map((L, i) => {
    const obj = Array.isArray(L) ? null : L;
    const [idx, who, style, caption] = obj ? [null, obj.who, obj.style, obj.caption] : L;
    const s0 = obj ? obj.t[0] : segs[idx[0]].s, e0 = obj ? obj.t[1] : segs[idx[idx.length - 1]].e;
    let ws = obj && obj.laugh ? [] : words.filter((w) => (w.s + w.e) / 2 >= s0 - 0.08 && (w.s + w.e) / 2 <= e0 + 0.08);
    const start = obj ? s0 : ws.length ? Math.min(s0, ws[0].s) : s0;
    const end = obj ? e0 : ws.length ? Math.max(e0, ws[ws.length - 1].e) : e0;
    const text = obj ? (ws.map((w) => w.w).join(" ") || obj.caption) : idx.map((k) => segs[k].text).join(" ");
    if (!ws.length) ws = pulses(env, s0, e0);
    return {
      i,
      speaker: who,
      style: style || "normal",
      start: r3(start),
      end: r3(end),
      text,
      caption: caption || text,
      words: ws.map((w) => ({ w: w.w, s: r3(w.s), e: r3(w.e) })),
    };
  });

  /* captions: from the line start to the next line start, capped at end + 0.6 s, frame aligned */
  lines.forEach((l, i) => {
    const next = lines[i + 1];
    const s = fr(l.start);
    let e = Math.min(fr(l.end + 0.6), next ? fr(next.start) : fr(dur));
    if (i === lines.length - 1) e = Math.min(fr(l.end + 1.2), dur);
    l.cap = { start: r3(s), duration: r3(Math.max(e - s, 0.2)) };
  });

  const pauses = [];
  for (let i = 1; i < lines.length; i++) {
    const gap = lines[i].start - lines[i - 1].end;
    if (gap >= 0.35) pauses.push({ after: i - 1, start: lines[i - 1].end, end: lines[i].start, len: r3(gap) });
  }

  /* loud moments with no transcribed word near them: screams, laughs, wails, impacts */
  const voiced = (t) => words.some((w) => t >= w.s - 0.12 && t <= w.e + 0.12);
  const sorted = [...env].filter((v) => v > -90).sort((a, b) => a - b);
  const p85 = sorted[Math.floor(sorted.length * 0.85)];
  const events = [];
  for (let f = 1; f < env.length - 1; f++) {
    const t = f / FPS;
    if (env[f] < p85 || voiced(t)) continue;
    const last = events[events.length - 1];
    if (last && t - last.end <= 0.15) {
      last.end = r3(t);
      if (env[f] > last.peakDb) Object.assign(last, { peak: r3(t), peakDb: env[f] });
    } else events.push({ start: r3(t), end: r3(t), peak: r3(t), peakDb: env[f] });
  }
  const loudEvents = events.filter((e) => e.end - e.start >= 0.1).map((e) => ({ ...e, peakDb: Math.round(e.peakDb * 10) / 10 }));

  /* speech peaks: loudest frame inside each line (shout accents, shakes, SFX) */
  lines.forEach((l) => {
    let best = -200, bt = l.start;
    for (let f = Math.floor(l.start * FPS); f <= Math.ceil(l.end * FPS) && f < env.length; f++) if (env[f] > best) [best, bt] = [env[f], f / FPS];
    l.peak = { t: r3(bt), db: Math.round(best * 10) / 10 };
  });

  /* shot refs are Whisper SEGMENT indices (or {t}); a cut opens 2 frames before that segment's line */
  const lineOfSeg = (k) => lines[plan.lines.findIndex((L) => Array.isArray(L) && L[0].includes(k))];
  const at = (ref) =>
    typeof ref === "number" ? fr(lineOfSeg(ref).start - 2 / FPS) : ref.line !== undefined ? fr(lines[ref.line].start - 2 / FPS) : fr(ref.t);
  const shotStarts = plan.shots.map(([ref], i) => (i === 0 ? 0 : Math.max(0, at(ref))));
  const shots = plan.shots.map(([ref, angle, desc], i) => {
    const s = shotStarts[i], e = i + 1 < shotStarts.length ? shotStarts[i + 1] : dur;
    const covers = lines.filter((l) => l.start >= s - 0.1 && l.start < e - 0.05).map((l) => l.i);
    return { id: `s${n}-shot-${String(i + 1).padStart(2, "0")}`, angle, start: r3(s), duration: r3(e - s), lines: covers, desc };
  });
  for (let i = 1; i < shots.length; i++) if (shots[i].start <= shots[i - 1].start) throw new Error(`skit ${n}: shot ${i + 1} does not start after shot ${i}`);

  const out = {
    skit: `skit-0${n}`,
    title: plan.title,
    subtitle: plan.sub,
    audio: {
      source: `${n}.wav`,
      play: `assets/audio/${n}-norm.wav`,
      duration: dur,
      sampleRate: 44100,
      channels: 2,
      loudnorm: "I=-16:TP=-1.5:LRA=11",
    },
    whisper: { engine: "whisper-cli (whisper.cpp)", model: "ggml-large-v3-turbo-q5_0", language: "en", segments: segs.length, words: words.length },
    fps: FPS,
    cast,
    counts: { lines: lines.length, words: lines.reduce((a, l) => a + l.words.length, 0), pauses: pauses.length, loudEvents: loudEvents.length, shots: shots.length, angles: [...new Set(shots.map((s) => s.angle))].sort().join("") },
    shots,
    lines,
    pauses,
    loudEvents,
  };
  fs.mkdirSync(path.join(ROOT, "scripts/beats"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, `scripts/beats/skit-0${n}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log(`skit-0${n}: ${JSON.stringify(out.counts)}`);
}

const which = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [1, 2, 3, 4];
which.forEach(build);
