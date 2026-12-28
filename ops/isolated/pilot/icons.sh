#!/bin/bash
set -euo pipefail
out=$1
# Standard ImageMagick packaging only. Use the reviewed Dokfa artwork unmodified.
echo '3e9bc19eff3bbacd2508e3951fc8101bccf2f54a375c94e51335140a539f0b87  app-icon-512.png' | sha256sum -c -
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export MAGICK_THREAD_LIMIT=1
# The features fit a disk centred at (261,269), radius 271 in the source.
# 368/512 scaling and offset (68,63) put the disk inside radius 204.8.
# Blend only low-intensity sky near the outside, avoiding a visible square border.
magick -size 512x512 xc:'#001442' \( app-icon-512.png -filter Lanczos -resize 368x368 -alpha set -channel A -fx 'min(1,min(min(i,j),min(w-1-i,h-1-j))/55+max(0,(max(r,g)-0.18)*12))' +channel \) -geometry +68+63 -compose over -composite -alpha off -strip PNG24:"$tmp/master.png"
for n in 32 192 512;do
 magick "$tmp/master.png" -filter Lanczos -resize "$n"x"$n" -strip PNG24:"$out/app-icon-$n.png"
done
cp "$out/app-icon-512.png" "$out/app-icon-maskable.png"
if [[ -n ${2:-} ]];then
 for order in 2 3 4;do
  for n in 48 64 96; do
   expr="pow(abs((i-255.5)/256),$order)+pow(abs((j-255.5)/256),$order)<=1"
   if [[ $order == 3 ]];then expr="pow(max(abs(i-255.5)-144,0),2)+pow(max(abs(j-255.5)-144,0),2)<=12544";fi
   magick "$tmp/master.png" -alpha set -channel A -fx "$expr" +channel -resize "$n"x"$n" -background '#283952' -gravity center -extent 116x112 "$tmp/$order-$n.png"
  done
 done
 magick montage "$tmp"/[234]-*.png -tile 3x3 -geometry +0+0 -background '#283952' -strip "$2"
fi
