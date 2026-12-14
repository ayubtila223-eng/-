#!/usr/bin/env bash
# Placeholder Russian narration via espeak-ng, darkened with ffmpeg.
# Replace public/vo*.wav with a real voice-over recording for production.
set -e
cd "$(dirname "$0")/../public"
i=1
for line in "Три часа ночи." "Кикимора уже здесь." "Но домовой не даст тебя в обиду."; do
  espeak-ng -v ru -s 118 -p 18 -a 160 -g 6 -w /tmp/vo_raw.wav "$line"
  ffmpeg -y -loglevel error -i /tmp/vo_raw.wav -af "asetrate=22050*0.86,aresample=44100,atempo=1.08,lowpass=f=4200,highpass=f=90,aecho=0.8:0.6:60|140:0.25|0.15,volume=1.6" -ar 44100 -ac 2 vo$i.wav
  ffprobe -v error -show_entries format=duration -of csv=p=0 vo$i.wav
  i=$((i+1))
done
