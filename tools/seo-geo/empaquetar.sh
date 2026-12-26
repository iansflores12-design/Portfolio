#!/bin/sh
# Pasa los PNG del render a WebP.  Uso: empaquetar.sh <png horizontales> <png verticales>
set -e
out="$(dirname "$0")/../../assets/seo-geo"
mkdir -p "$out/d" "$out/m"
webp() { ffmpeg -nostdin -loglevel error -y -i "$1" $3 -c:v libwebp -quality 78 -compression_level 6 "$2"; }
for f in "$1"/*.png; do webp "$f" "$out/d/$(basename "$f" .png).webp"; done
for f in "$2"/*.png; do [ -e "$f" ] && webp "$f" "$out/m/$(basename "$f" .png).webp"; done
for s in busqueda:072 reserva:106 capas:156 ia:176; do
  [ -e "$1/${s#*:}.png" ] && webp "$1/${s#*:}.png" "$out/still-${s%:*}.webp" "-vf crop=900:900:650:0"
done
