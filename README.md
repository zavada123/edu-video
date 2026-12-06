# edu-video · Відеомонтаж

Тренажер відеомонтажу для [eduprostir.com](https://eduprostir.com). Учень обрізає й розрізає кліпи,
додає переходи, титри і музику та зберігає готовий ролик. Редактор працює в браузері, на комп'ютері й телефоні.
Відео не завантажується на сервер: файли лишаються на пристрої учня.

В основі — [OpenReel Video](https://github.com/Augani/openreel-video) (MIT). Що саме змінено, див. [NOTICE.md](NOTICE.md).
Оригінальний опис OpenReel: [README.upstream.md](README.upstream.md).

## Уроки

Урок відкривається адресою `index.html?lesson=<id>`. Тренажер створює новий проєкт 1920×1080
і показує картку завдання: крок, підказку і жовту рамку навколо потрібної кнопки.
Перевірка читає стан проєкту, а не кліки, тож будь-який правильний спосіб виконати крок зараховується.

| Id | Урок | Кроки |
|---|---|---|
| `lesson1` | Знайомство з редактором | імпорт відео, кліп на шкалі часу, відтворення |
| `lesson2` | Розрізаємо і прибираємо зайве | кліп на шкалі часу, розрізати ножем, видалити частину |

Код уроків — `apps/web/src/edu/lessons/`:

- `catalog.ts` — уроки і тексти завдань;
- `checks.ts` — умови кроків (кількість файлів і кліпів, відтворення, обрізаний кліп);
- `LessonCard.tsx`, `TargetRing.tsx` — картка завдання і рамка біля кнопки;
- `bridge.ts` — події для сайту.

### Події для сайту

Тренажер надсилає події через `BroadcastChannel("edu-video")` і `window.opener.postMessage`,
так само як тренажер Blender:

```json
{ "source": "edu-video", "type": "lesson-start", "lesson": "lesson1" }
{ "source": "edu-video", "type": "step-done", "lesson": "lesson1", "step": "import", "index": 0 }
{ "source": "edu-video", "type": "lesson-done", "lesson": "lesson1" }
```

## Що змінено в OpenReel

- Українська мова за замовчуванням (`packages/i18n/src/uk.json`). Перекладено головні екрани; решта поки англійською.
- Вимкнено функції, що звертаються до сторонніх сервісів: ШІ, спільне редагування, стокові відео й музика
  (`apps/web/src/edu/features.ts`).
- ffmpeg.wasm для незвичних форматів віддається з самого сайту (`ffmpeg-core/`), а не з CDN.

## Збірка

Потрібні Node.js 22 і pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev          # розробка: http://localhost:5173/?lesson=lesson1
pnpm build        # статичні файли в apps/web/dist
```

`apps/web/dist` можна віддавати будь-яким вебсервером. Серверу потрібні заголовки
`Cross-Origin-Opener-Policy: same-origin` і `Cross-Origin-Embedder-Policy: require-corp`
та дозвіл на файл 32 МБ (`ffmpeg-core/ffmpeg-core.wasm`).

## Перевірки

```sh
pnpm typecheck
pnpm --filter @openreel/i18n test:run      # переклади
cd apps/web && npx vitest run src/edu       # уроки
pnpm test                                   # усі тести (довго)
```

## Структура

```
apps/web          редактор (React, Vite); наш код — src/edu/
packages/core     рушій: шкала часу, відтворення, експорт
packages/i18n     переклади
apps/desktop, apps/studio, apps/image, apps/cloud   частини OpenReel, які тренажер не використовує
```

## Ліцензія

Код — MIT ([LICENSE](LICENSE)), як і в OpenReel. Сторонні частини мають власні ліцензії, див. [NOTICE.md](NOTICE.md).
Назва OpenReel належить її авторам; ЕдуПростір не пов'язаний з проєктом OpenReel.
