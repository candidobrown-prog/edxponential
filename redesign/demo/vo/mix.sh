set -e
dir=$1; out=$2; R=/home/user/edxponential/redesign/demo
starts=(0.6 9.0 15.6 27.6 40.6 52.6 62.5 72.6 80.8)
in=""; fc=""; mixin=""
for i in 0 1 2 3 4 5 6 7 8; do in="$in -i $dir/l$i.wav"; ms=$(python3 -c "print(int(${starts[$i]}*1000))"); fc="$fc[$((i+1)):a]adelay=${ms}|${ms}[a$i];"; mixin="$mixin[a$i]"; done
ffmpeg -y -loglevel error -i $R/edxponential-demo-90s.mp4 $in -filter_complex "${fc}${mixin}amix=inputs=9:normalize=0,apad,atrim=0:90,loudnorm=I=-16:TP=-1.5:LRA=11[aout]" -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 160k -ar 48000 -movflags +faststart -shortest $out
