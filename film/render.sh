#!/usr/bin/env bash
# Renders the film scene by scene, writes the soundtrack and joins them.
#   npm run dev -- --port 5199        (in another terminal; do not edit files while it renders)
#   bash film/render.sh               the whole film, to film/xchange-film.mp4
#   bash film/render.sh 34-35 35-36   only these seconds again, then join everything
# JOBS: how many scenes at once (4). SCALE: 0.5 gives a quick half-size check.
set -euo pipefail
cd "$(dirname "$0")/.."
JOBS=${JOBS:-4}; SCALE=${SCALE:-1}; URL=${URL:-http://localhost:5199}; OUT=${OUT:-film/xchange-film.mp4}; TMP=${TMP_DIR:-film/.parts}
ALL="0-2.5 2.5-4.5 4.5-8 8-10 10-12 12-14 14-16 16-17 17-18.5 18.5-20 20-22 22-24 24-26 26-28 28-30 30-32 32-34 34-35 35-36 36-38 38-40 40-42 42-44 44-46"
mkdir -p "$TMP"
part() { set -o pipefail; local f=${1%%-*} t=${1#*-}; node film/shoot.mjs "$URL/film/edit.html?s=$SCALE&ui=3.4&from=$f&to=$t" "$TMP/$1.mp4" 1920 1080 30 "$(node -p "Math.round($f*30)")" "$(node -p "Math.round($t*30)")" 6 13 | tail -1 | sed "s/^/$1 /"; }
export -f part; export URL SCALE TMP
echo "${*:-$ALL}" | tr ' ' '\n' | xargs -P "$JOBS" -I{} bash -c 'part {}'
python3 film/snd/score.py "$TMP/sound.wav"
for s in $ALL; do echo "file '$s.mp4'"; done > "$TMP/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/list.txt" -i "$TMP/sound.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -profile:v high -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
