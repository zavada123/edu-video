# Sample files for the lessons

The lesson list (`src/edu/lessons/LessonList.tsx`) links these files, so a student without a video of their own can do every lesson.
EduProstir made them with FFmpeg filters (no outside pictures or music), so they are free to use under the license of this repository.

| File | Content | Command |
|---|---|---|
| `zrazok-1.mp4` | 8 s, 1280 × 720, a blue and orange gradient that moves, a quiet 220 Hz tone | `ffmpeg -f lavfi -i "gradients=s=1280x720:r=30:speed=0.015:d=8:c0=0x1e3a8a:c1=0x0ea5e9:c2=0xfacc15:c3=0xf97316:nb_colors=4" -f lavfi -i "sine=f=220:d=8,volume=0.15" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 64k -shortest zrazok-1.mp4` |
| `zrazok-2.mp4` | 8 s, 1280 × 720, a green and yellow spiral gradient, a quiet 330 Hz tone | `ffmpeg -f lavfi -i "gradients=s=1280x720:r=30:speed=0.03:d=8:type=spiral:c0=0x14532d:c1=0x22c55e:c2=0xfde047:nb_colors=3" -f lavfi -i "sine=f=330:d=8,volume=0.15" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 64k -shortest zrazok-2.mp4` |
| `muzyka.mp3` | 16 s, four notes (C, E, G, C) that repeat | `ffmpeg -f lavfi -i "aevalsrc='0.25*sin(2*PI*t*(262*(lt(mod(t,4),1))+330*(gte(mod(t,4),1)*lt(mod(t,4),2))+392*(gte(mod(t,4),2)*lt(mod(t,4),3))+523*gte(mod(t,4),3)))*(1-mod(t,0.5)*1.6)':s=44100:d=16" -c:a libmp3lame -b:a 96k muzyka.mp3` |
