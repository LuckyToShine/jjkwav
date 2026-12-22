#!/usr/bin/env bash
# Copy the four source tracks from ~/rwav into ./assets/audio/ as real 44.1 kHz stereo WAV files.
# The tracks are third-party audio, so they are gitignored and never pushed.
# Accepts either ~/rwav/N.wav (copied as is) or ~/rwav/N.mp3 (decoded to WAV).
# Also writes N-norm.wav (loudnorm I=-16:TP=-1.5:LRA=11), the copy the skits play.
set -euo pipefail
src="${RWAV_DIR:-$HOME/rwav}"
dest="$(cd "$(dirname "$0")/.." && pwd)/assets/audio"
mkdir -p "$dest"
for n in 1 2 3 4; do
  if [[ -f "$src/$n.wav" ]]; then
    cp --remove-destination "$src/$n.wav" "$dest/$n.wav"
  elif [[ -f "$src/$n.mp3" ]]; then
    ffmpeg -hide_banner -loglevel error -y -i "$src/$n.mp3" -c:a pcm_s16le -ar 44100 -ac 2 "$dest/$n.wav"
  else
    echo "missing $src/$n.wav (or .mp3)" >&2
    exit 1
  fi
  ffmpeg -hide_banner -loglevel error -y -i "$dest/$n.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -ac 2 -c:a pcm_s16le "$dest/$n-norm.wav"
  ffprobe -v error -show_entries format=duration:stream=sample_rate,channels -of compact "$dest/$n.wav"
done
