#!/bin/sh
# Run from the repo root. Short closed GOPs keep reverse seeks inexpensive.
set -eu
out=${1:-src/media/phone}
mkdir -p "$out"
for name in civic-parcels nairobi-rain g63 aurelia aero-demo strata-demo mombasa-health customer-churn stream254-cinema; do
  source=$name
  width=480
  quality=29
  speed=1
  case "$name" in
    g63) source=g63-film ;;
    aurelia) source=aurelia-film; speed=6 ;;
    *-demo) width=544; quality=27 ;;
  esac
  ffmpeg -nostdin -loglevel error -y -i "src/media/$source.mp4" -an \
    -vf "setpts=PTS/$speed,fps=24,scale=$width:-2:flags=lanczos" \
    -c:v libx264 -pix_fmt yuv420p -preset slow -crf "$quality" \
    -g 8 -bf 0 -refs 2 -sc_threshold 0 -movflags +faststart "$out/$name-scroll.mp4"
done

# Short, low-bandwidth copies of the same timeline for the initial mobile seek.
starters=${2:-src/media/starters}
mkdir -p "$starters"
for pair in civic:civic-parcels rides:nairobi-rain onyx:g63 aurelia:aurelia aero:aero-demo strata:strata-demo health:mombasa-health churn:customer-churn stream:stream254-cinema; do
  ffmpeg -nostdin -loglevel error -y -i "$out/${pair#*:}-scroll.mp4" \
    -vf 'fps=8,scale=144:-2' -an -c:v libx264 -preset slow -crf 34 \
    -g 12 -bf 0 -movflags +faststart "$starters/${pair%:*}-starter.mp4"
done
