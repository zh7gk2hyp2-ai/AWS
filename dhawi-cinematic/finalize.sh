#!/usr/bin/env bash
# Compose the Blender hero + Remotion motion graphics + oud audio into the final ad.
set -e
ROOT=/home/user/AWS/dhawi-cinematic
FRAMES=/tmp/claude-0/s/260595470870/scratchpad/dhawi_hero
REM=$ROOT/remotion
OUTDIR=/tmp/claude-0/s/260595470870/scratchpad/out
AUDIO=/home/user/AWS/sounds/oud-16.mp3
CH=/usr/bin/google-chrome
mkdir -p "$OUTDIR"

echo "[1/3] encode hero (Blender frames -> smooth slow 30fps clip)"
# 48 source frames shown over ~5.6s, blended to 30fps for a premium slow turntable
ffmpeg -v error -y -framerate 8.5714 -i "$FRAMES/f_%04d.png" \
  -vf "minterpolate=fps=30:mi_mode=blend,scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -crf 16 "$REM/public/hero.mp4"
echo "    hero.mp4 $(du -h "$REM/public/hero.mp4" | cut -f1)"

echo "[2/3] render Remotion composition (silent)"
cd "$REM"
npx remotion render DhawiAd "$OUTDIR/dhawi-ad-silent.mp4" \
  --browser-executable="$CH" --concurrency=4 --log=error

echo "[3/3] mux oud audio (trim to video length, loudnorm, fades)"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTDIR/dhawi-ad-silent.mp4")
FO=$(python3 -c "print(max(0.1, $DUR-1.2))")
ffmpeg -v error -y -i "$OUTDIR/dhawi-ad-silent.mp4" -i "$AUDIO" \
  -filter_complex "[1:a]atrim=0:${DUR},afade=t=in:st=0:d=0.5,afade=t=out:st=${FO}:d=1.2,loudnorm=I=-15:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest \
  "$ROOT/dhawi-ad-final.mp4"
echo "DONE -> $ROOT/dhawi-ad-final.mp4 ($(du -h "$ROOT/dhawi-ad-final.mp4" | cut -f1), ${DUR}s)"
