#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
echo '3e9bc19eff3bbacd2508e3951fc8101bccf2f54a375c94e51335140a539f0b87  app-icon-512.png' | sha256sum -c -
export MAGICK_THREAD_LIMIT=1
out=$1
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Flatten only the low-intensity blue background onto a single opaque field.
# Keep all bright details and the interior (including dark helmet and clothing).
magick app-icon-512.png -alpha set -channel A -fx 'min(1,max(0,max(max((r*255-12)/30,(g*255-48)/30),(b*255-116)/32)))' +channel "$tmp/alpha.png"
magick "$tmp/alpha.png" -alpha extract -threshold 1% -morphology Close Disk:2 -bordercolor black -border 1 -fill gray50 -draw 'color 0,0 floodfill' -shave 1x1  -fx 'u<0.1?1:0' -fill white -draw 'polygon 148,279 262,246 330,294 309,335 275,314 268,322 216,324 190,337 149,364 153,332 136,324' -blur 0x6 "$tmp/inside.png"
magick "$tmp/alpha.png" -alpha extract "$tmp/inside.png" -compose Lighten -composite "$tmp/mask.png"
magick app-icon-512.png "$tmp/mask.png" -compose CopyOpacity -composite -background '#001442' -alpha remove -alpha off -strip PNG24:"$tmp/master.png"
# Artwork disk (261,269) radius 271. Pixel rounding included in test.
pack() {
 magick -size 512x512 xc:'#001442' \( "$tmp/master.png" -filter Lanczos -resize "$1"x"$1" \) -geometry "$2" -compose over -composite -strip PNG24:"$out/app-icon-$3.png"
}
pack 384 +60+54 maskable
pack 480 +11+4 512
for n in 32 192; do
 magick "$out/app-icon-512.png" -filter Lanczos -resize "$n"x"$n" -strip PNG24:"$out/app-icon-$n.png"
done
