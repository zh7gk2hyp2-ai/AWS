# DIRECTOR.md — «حارس العود» / *The Oud Seeker*

A one-file director's board for an AI anime short, driven by **Claude + Higgsfield MCP (Kling 4.5)**.
You direct in words (and the **Voice Notes** slots below); Claude turns each note into prompts, generates a
cheap still per shot, prices every credit, waits for your OK, then animates. Nothing expensive runs without approval.

- **Format:** cel-anime, cinematic **2.4:1**, ~**50 s**, 8 shots.
- **Brand:** Atelier Dhawi / معمل دهن العود. Tone: reverent, lonely, warm.
- **Status legend:** ✅ still generated · ⬜ still to generate · 🎬 animated.

---

## 1 · GLOBAL STYLE PREFIX  *(locked look — prepended verbatim to every prompt)*

```
Cinematic anime film still, hand-drawn cel-shaded 2D animation in the style of Studio Ghibli
and Makoto Shinkai. Painterly watercolor backgrounds, warm amber-and-gold earthy palette,
muted desaturated colors, volumetric dusk light, drifting sand and fine particles, soft film
grain, delicate linework. 2.4:1 cinematic composition. Reverent, lonely, intimate mood.
```
> Edit this block once → Claude re-applies it to all 8 shots. One shot may **override** it (see its block).

---

## 2 · @-ASSET GLOSSARY  *(declared once, reused everywhere → keeps characters/places consistent)*

| @ref | What | Higgsfield job id (reuse as `medias` reference) | Local still |
|------|------|--------------------------------------------------|-------------|
| `@wanderer` | Weathered Arabian wanderer, pale keffiyeh + black agal, earth-brown robe, staff, satchel | `3c5c7795-c059-481d-9696-d1b1d64241aa` | `assets/01_establish.png` ✅ |
| `@wanderer_face` | Same man, emotional close-up reference | `c066394e-ff32-4ff5-b1c1-18b68d9bc057` | `assets/02_face.png` ✅ |
| `@oud_tree` | Ancient gnarled agarwood tree, bark bleeding glowing golden resin | `c5105cd6-b55f-4f3c-82e7-26cee112850d` | `assets/03_tree.png` ✅ |
| `@golden_drop` | A single luminous golden drop of oud oil in cupped hands | `e84e6c85-54a4-4334-9809-7ba8915f720f` | `assets/06_drop.png` ✅ |
| `@desert` | Vast golden dunes at dusk, one lone tree on the horizon | — | (in 01) |
| `@vial` | Small glass vial holding a glowing drop of oud oil | `7f58b0fe-c2c5-4e1f-bc2d-fc6f310f3609` | `assets/07_night.png` ✅ |

> **How consistency works:** when a shot lists `@wanderer`, Claude passes that job id as an `image_references`
> media to the image model, so the same face/costume returns. Same trick PJ Ace's board uses.

---

## 3 · TIMING BUDGET  *(cut durations sum to runtime; one 6–8 s hero hold)*

| # | Shot | Size | Dur | Running |
|---|------|------|-----|---------|
| 1 | Establish — crossing the dunes | WIDE | 7 s | 0:07 |
| 2 | The seeker's face | CU | 5 s | 0:12 |
| 3 | The oud tree revealed | WIDE→push | 6 s | 0:18 |
| 4 | Hand on the bark | MCU | 5 s | 0:23 |
| 5 | The resin wells up | INSERT | 5 s | 0:28 |
| 6 | He catches the drop | CU (hands) | **8 s hero** | 0:36 |
| 7 | Night — the distilled light | MS | 6 s | 0:42 |
| 8 | Dawn — he walks on + title | WIDE | 8 s | 0:50 |

---

## 4 · SHOTS

Each shot = **Still prompt** (image, ~0.75 cr) → **Kling motion prompt** (`Style → Characters → Scene → CUT`) → sound + subtitle.
Claude generates the still first; on your OK it animates (Kling 4.5, image→video).

### Shot 1 — Establish ✅ still
- **@refs:** `@wanderer`, `@desert`
- **Still:** *(done — `assets/01_establish.png`)*
- **Kling (animate from still):**
  `[STYLE PREFIX] · @wanderer walks away from camera across the dune ridge toward the distant lone tree.
  CUT 1: slow push-in, wind lifts robe and sand streams off the crest, clouds drift, heat shimmer. Hold wide.`
- **SUB:** «في أقصى الرمل… تبدأ الحكاية.» / *Where the sand ends, the story begins.*
- **SFX:** wind, distant ney flute (use `sounds/` oud bed).

### Shot 2 — The seeker's face ✅ still
- **@refs:** `@wanderer_face`
- **Still:** *(done — `assets/02_face.png`)*
- **Kling:** `[STYLE PREFIX] · @wanderer_face. CUT 1: micro-movement — eyes narrow against the sun, keffiyeh edge
  flutters, a breath. Shallow DOF, rim light breathes. Almost still, alive.`
- **SUB:** «قيل إنّ للعود حارساً.» / *They say the oud has a keeper.*

### Shot 3 — The oud tree revealed ✅ still
- **@refs:** `@oud_tree`
- **Still:** *(done — `assets/03_tree.png`)*
- **Kling:** `[STYLE PREFIX] · @oud_tree. CUT 1: slow push toward the trunk, golden resin veins pulse and glow,
  embers and spores drift up, mist rolls at the roots.`
- **SUB:** «شجرةٌ تنزف ذهباً.» / *A tree that bleeds gold.*

### Shot 4 — Hand on the bark ✅ still
- **@refs:** `@wanderer` (hand + sleeve), `@oud_tree`
- **Still:** done — `assets/04_hand.png` · job `9f5823da-40de-47ba-859d-729b97a2c0ea`
- **Still prompt:** `[STYLE PREFIX] · a weathered hand of @wanderer presses flat against the glowing cracked bark of
  @oud_tree, golden resin light spilling between the fingers, three-quarter MCU, dusk.`
- **Kling:** `CUT 1: the hand settles on the bark; resin light swells under the palm; faint heartbeat glow.`
- **SUB:** «لا يُؤخذ العود… يُستأذن.» / *The oud is not taken — it is asked.*

### Shot 5 — The resin wells up ✅ still
- **@refs:** `@oud_tree`, `@golden_drop`
- **Still:** done — `assets/05_resin.png` · job `1ed1c1b4-9ee0-4939-8527-ad7ec794428b`
- **Still prompt:** `[STYLE PREFIX] · extreme macro insert of @oud_tree bark: a bead of molten golden oud resin
  swells out of a crack, trembling, catching the light, about to fall. Dark intimate background.`
- **Kling:** `CUT 1: the bead grows, quivers, and a single @golden_drop detaches and begins to fall in slow motion.`
- **SFX:** a single soft chime as it releases.

### Shot 6 — He catches the drop ✅ still · **HERO 8 s**
- **@refs:** `@golden_drop`, `@wanderer` (hands)
- **Still:** *(done — `assets/06_drop.png`)*
- **Kling:** `[STYLE PREFIX] · cupped weathered hands of @wanderer. CUT 1: the @golden_drop falls into the cupped
  palms and settles; light radiates and breathes; dust motes drift through the glow. Long reverent hold.`
- **SUB:** «قطرةٌ واحدة… تكفي.» / *A single drop… is enough.*

### Shot 7 — Night, the distilled light ✅ still
- **@refs:** `@wanderer`, `@vial`
- **Still:** done — `assets/07_night.png` · job `7f58b0fe-c2c5-4e1f-bc2d-fc6f310f3609`
- **Still prompt:** `[STYLE PREFIX] · night, @wanderer kneels by a small ember fire, holding up @vial — a glass vial
  with the glowing golden drop inside; warm firelight on his face, stars above, MS.`
- **Kling:** `CUT 1: firelight flickers on the vial; the drop glows softly; he exhales; embers rise.`
- **SUB:** «حفظها… ليحكيها.» / *He kept it, to tell its tale.*

### Shot 8 — Dawn, he walks on + title ✅ still
- **@refs:** `@wanderer`, `@desert`
- **Still:** done — `assets/08_dawn.png` · job `02325868-1981-4bcb-8d7e-5e26a412080d`
- **Still prompt:** `[STYLE PREFIX] · dawn, @wanderer walks toward the rising sun across soft dunes, @vial glowing
  at his side, long shadow behind, hopeful warm light, WIDE.`
- **Kling:** `CUT 1: he walks on, sun flares gently, sand drifts; slow, settling. Fade to title.`
- **END CARD (added in post, not Kling):** «حارس العود» — أتيليه ضاوي · *The Oud Seeker.*
- **SFX:** oud melody swells, then rests.

---

## 5 · VOICE NOTES  *(your director's slots — drop a note; Claude revises that shot)*

> Leave a note per shot like `@6: اجعل التوهّج أبطأ وأدفأ`. Claude matches it to the shot number,
> rewrites that block's prompt, regenerates only that still/clip, and re-prices it. Nothing else changes.

- `@1:` …
- `@2:` …
- `@3:` …
- (…)

---

## 6 · COST GATE  *(nothing expensive runs without your OK)*

- **Images:** ~**0.75 cr** each (nano-banana). 8 stills ≈ **6 cr**.
- **Video (Kling 4.5):** priced per shot **before** generating — Claude quotes it, you approve, then it runs.
- **Current balance:** ~58 cr → enough for all stills + a **test-animate of 1–2 hero shots**, not the full 8 clips.
- **Rule:** plan (free) → stills (cheap, approve the look) → quote each clip → animate approved clips → assemble + sound.

---

## 7 · HOW CLAUDE RUNS THIS

1. Read this file. Generate any ⬜ stills (reusing `@` job ids as references for consistency).
2. Show stills; take your Voice Notes; revise.
3. Quote each shot's Kling cost; on approval, animate still→video (first-frame = the still).
4. Stitch clips in order (ffmpeg), add the oud bed from `sounds/`, burn Arabic/English subtitles, add the end card.
5. Deliver the short + keep every job id here so any shot can be re-rolled cheaply.
