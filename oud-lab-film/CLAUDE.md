# Oud Oil Lab — Film (معمل دهن العود)

A 45s painted-world film, 8 shots, deterministic canvas render. "Gold is a material lit from inside the picture."

## Files
| File | What |
|------|------|
| `film.js` | The film: a deterministic `render(t)` over `DUR=45`s on a 1920×1080 canvas |
| `lib.js` | Shared drawing helpers (palette, `cnv`, easing, text) |
| `audio.py` | Self-contained audio synthesis (numpy/soundfile physical models, no downloads) |
| `TREATMENT.md` | Director's treatment and shot plan |
| `fonts/` | Amiri, ArefRuqaa (Arabic calligraphy) — load these, not system fonts |

## Render
- `film.js` runs under the lemo-opuscar canvas engine, which supplies `cnv`, `W`, `H` and the still/video renderers; it is not a standalone node script.
- Output goes to `out/` and `stills/` — both gitignored; never commit renders.

## Conventions
- `render(t)` must be deterministic: same `t` → same frame. No wall-clock, no unseeded RNG.
- Mux audio with plain `ffmpeg -c:v copy -c:a aac -af loudnorm`. ffmpeg 6.x breaks two-pass loudnorm mux — needs 7+ (see `TREATMENT.md`); render silent first, add audio when 7+ is available.
- Arabic text is RTL with real shaping; verify tashkeel against the source before shipping.

## References
| Need | File |
|------|------|
| Treatment / shot plan | `TREATMENT.md` |

## Commit Attribution
```
Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WRcxsZ6qcRFKf9fPZW8NAD
```
