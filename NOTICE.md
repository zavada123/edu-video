# NOTICE

edu-video is a fork of OpenReel Video.

- Upstream: https://github.com/Augani/openreel-video
- Upstream commit: b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f (2026-11-30)
- Upstream license: MIT, Copyright (c) 2024-2026 Augustus Otu and Contributors (see LICENSE)

The name "OpenReel" belongs to the upstream project. EduProstir is not affiliated with it.

## Changes in this fork

- `packages/i18n`: Ukrainian locale (`uk.json`, partial; missing entries fall back to English) and Ukrainian as the default language.
- `apps/web/src/edu/features.ts`: switches that hide AI, live collaboration and stock media entry points.
- `packages/core/src/media/ffmpeg-fallback.ts`, `apps/web/vite-plugins/ffmpeg-core.ts`: the ffmpeg core is served by the app under `ffmpeg-core/`, not from unpkg.
- `apps/web/src/edu/lessons/`: lessons, step checks, the task card and site events. `App.tsx` shows the card, `main.tsx` opens a new project for a lesson link, `components/editor/tour/useTour.ts` does not start the general tour in a lesson. `services/export-runner.ts` and `stores/export-queue-store.ts` tell the lessons that an export finished.
- Base path: `apps/web/vite.config.ts` reads `EDU_VIDEO_BASE`; the 3D text fonts in `packages/core/src/video/overlay-three-renderer.ts` are resolved against the page. The upstream service worker is not registered (`services/service-worker.ts`, switch `offlineCache` in `edu/features.ts`).
- `main.tsx` shows the lesson list (`edu/lessons/LessonList.tsx`) on the trainer page without a lesson; `public/samples/` holds sample files for the lessons; `index.html` has the Ukrainian title.
- Translations: the effect and transition cards translate their names in screen-reader labels, and the export dialog button label is translated.
- Removed: Apple SF Symbols exports (`icons/`), store and marketing files, upstream planning docs and the upstream release, review and desktop workflows.

## Third-party parts with their own licenses

- ffmpeg.wasm core (`@ffmpeg/core` 0.12.6), served under `ffmpeg-core/`: the npm package is MIT; the FFmpeg build inside it includes GPL components (for example x264). Source: https://github.com/ffmpegwasm/ffmpeg.wasm and https://ffmpeg.org.
- Mediabunny: MPL-2.0, https://github.com/Vanilagy/mediabunny
- onnxruntime-web: MIT, https://github.com/microsoft/onnxruntime
- Other npm dependencies keep their own licenses (see each package in `node_modules`).
