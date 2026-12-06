<h1 align="center">edu-video</h1>

<p align="center">
  <b>A video-editing trainer for computer science lessons: clips, the timeline, cuts, transitions, titles, music and self-checking tasks.</b><br>
  Built on <a href="https://github.com/Augani/openreel-video">OpenReel Video</a> (MIT). Made for the Ukrainian school curriculum.
</p>

<p align="center">
  <a href="#lessons">Lessons</a> ·
  <a href="#lesson-format">Lesson format</a> ·
  <a href="#embedding">Embedding</a> ·
  <a href="#development">Development</a> ·
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="docs/screenshot.png" alt="edu-video: a clip on the timeline, the blade tool framed in yellow, the task card at the bottom right" width="800">
</p>

## Why

Students should learn what every video editor has: importing media, the timeline, trimming and splitting clips, transitions, titles, music and volume, speed, export to MP4. A real editor shows hundreds of tools at once and cannot tell a teacher whether the task is done. `edu-video` is a full browser video editor where each lesson gives one task at a time, points at the needed control and checks the result itself.

The student-facing interface is in Ukrainian. It was built for [EduProstir](https://eduprostir.com).

## Features

- **A full editor**: multi-track timeline, blade, ripple and rolling edits, transitions, text and titles, audio tracks and volume, speed, filters and colour, keyframes, export to MP4 and WebM. Everything runs in the browser (WebCodecs, WebGPU); media files never leave the device.
- **Phone layout**: on a narrow screen the editor switches to a phone layout with tool tabs at the bottom (Монтаж, Аудіо, Текст, Ефекти).
- **Task card**: the lesson title, the step number, the task, a hint on request and a yellow ring around the control the step needs. The card moves to the top on a phone.
- **Self-checking steps**: a check reads the project state (files, clips, durations, playback), not the clicks, so every correct way to do the task passes. A step that is already true is passed at once.
- **Events for the site**: lesson start, every finished step and the finished lesson go to the page through `postMessage` and a `BroadcastChannel`.
- **No outside services**: AI features, live collaboration and stock media are off ([`apps/web/src/edu/features.ts`](apps/web/src/edu/features.ts)). The ffmpeg.wasm core for unusual video formats is served by the trainer itself, not from a CDN.
- **Ukrainian interface** by default ([`packages/i18n/src/uk.json`](packages/i18n/src/uk.json)). The main desktop and phone screens are translated; the rest falls back to English for now.

<p align="center">
  <img src="docs/screenshot-phone.png" alt="edu-video on a phone: the project list with the New project button" width="260">
</p>

## Lessons

| Id | Lesson | Steps |
|---|---|---|
| `lesson1` | Знайомство з редактором | Import a video, put the clip on the timeline, play it |
| `lesson2` | Розрізаємо і прибираємо зайве | Put a clip on the timeline, split it with the blade, delete one part so that one shorter clip stays |

Open a lesson with `?lesson=<id>`, for example `index.html?lesson=lesson2`. The trainer creates a new 1920 × 1080 project and does not show the general editor tour.

Planned: transitions, titles, music and volume, speed and filters, export to MP4; tools a lesson does not open will be grey.

## Lesson format

A lesson is an object in [`apps/web/src/edu/lessons/catalog.ts`](apps/web/src/edu/lessons/catalog.ts), typed by [`types.ts`](apps/web/src/edu/lessons/types.ts):

```ts
{
  id: "lesson2",
  title: "Розрізаємо і прибираємо зайве",
  steps: [
    {
      id: "split",
      text: "Постав курсор посередині кліпу і розріж його інструментом **Ніж**.",  // **…** is a button name
      hint: "Вибери **Ніж** (клавіша B) і клацни по кліпу. Або виділи кліп і натисни S.",
      target: { kind: "label", label: "Blade tool (B)" },  // English i18n key of the control's aria-label or title
      check: { kind: "videoClipCount", min: 2, max: 99 },
    },
  ],
}
```

### Checks

| `kind` | Passes when |
|---|---|
| `mediaCount` | The media library has at least `min` files |
| `videoClipCount` | The number of picture clips (video or image media, not on audio tracks) is within `min`..`max` |
| `playing` | Playback is running |
| `singleClipTrimmed` | Exactly one picture clip is on the timeline and it is shorter than its source by at least `seconds` |

The checks are in [`checks.ts`](apps/web/src/edu/lessons/checks.ts). A new check is a new member of the `StepCheck` union and a new branch in `passes()`; the compiler shows every place to update.

## Embedding

Build the trainer and put `apps/web/dist/` on your server (for example under `/video/`). Show it in an iframe or open it in a new tab:

```html
<iframe src="/video/?lesson=lesson1" allow="fullscreen; cross-origin-isolated" style="width:100%;height:720px;border:0"></iframe>
```

The server must send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, and must allow one 32 MB file (`ffmpeg-core/ffmpeg-core.wasm`, fetched only when a file needs it).

The trainer posts messages to the parent page (iframe), to the page that opened it (new tab) and to `BroadcastChannel("edu-video")`:

```js
window.addEventListener('message', (event) => {
  if (event.data?.source !== 'edu-video') return
  // { source, type: 'lesson-start', lesson }
  // { source, type: 'step-done', lesson, step, index }
  // { source, type: 'lesson-done', lesson }
})
```

The checks run in the browser.

## Development

Node.js 22 and pnpm 11.

```bash
pnpm install --frozen-lockfile
pnpm dev                                      # http://localhost:5173/?lesson=lesson1
pnpm build                                    # static site in apps/web/dist
pnpm typecheck
pnpm --filter @openreel/i18n test:run         # translations
cd apps/web && npx vitest run src/edu         # trainer logic
pnpm test                                     # every test of the editor (slow)
```

The trainer code is in [`apps/web/src/edu/`](apps/web/src/edu). Changes to the OpenReel files are small and listed in [NOTICE.md](NOTICE.md): the Ukrainian locale and default language in `packages/i18n`, the feature switches in the toolbar, menus, media panel and phone header, the self-hosted ffmpeg core, the lesson card in `App.tsx` and the tour switch in `useTour.ts`. `apps/desktop`, `apps/studio`, `apps/image` and `apps/cloud` come from OpenReel and are not used by the trainer.

Every push to `main` and every pull request runs the type check, translations check, lint and tests.

## License

[MIT](LICENSE). Based on [OpenReel Video](https://github.com/Augani/openreel-video) by Augustus Otu and Contributors, MIT licence; the original README is [README.upstream.md](README.upstream.md). Third-party parts with their own licences (ffmpeg.wasm, Mediabunny, onnxruntime-web) are listed in [NOTICE.md](NOTICE.md). This project is not affiliated with OpenReel, CapCut or any other maker of video editors.
