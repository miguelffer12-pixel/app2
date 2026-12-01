#!/bin/bash
# Une vídeo + mezcla, hace la portada y deja la entrega en entregas/<video>/
# Uso: bash kit/entrega.sh videos/01-fuente-zoo <segundo_para_portada>
set -e
V=$1; B=$V/build; N=$(basename $V); OUT=entregas/$N; mkdir -p $OUT
ffmpeg -loglevel error -y -i $B/video.mp4 -i $B/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest $OUT/$N.mp4
node kit/render.js $V --portada ${2:-3.5}
cp $B/portada.jpg $OUT/$N-portada.jpg
cp $V/post.txt $OUT/$N-post.txt 2>/dev/null || true
echo "--- comprobación ---"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,bit_rate -show_entries format=duration -of compact $OUT/$N.mp4
ffmpeg -hide_banner -i $OUT/$N.mp4 -af loudnorm=I=-14:TP=-2:print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
ls -la $OUT
