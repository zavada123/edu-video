import type { Lesson, LessonStep } from "./types";

/** Minimum cut, in seconds, that counts as a trim in lesson 2. */
const TRIM_SECONDS = 1;
/** Music volume that counts as "quieter" in lesson 5: about -3 dB (1 is the original volume). */
const QUIET_MUSIC_VOLUME = 0.71;
/** Smallest speed change that counts in lesson 6 (1 is normal speed). */
const SPEED_DELTA = 0.2;

/** The first step of most lessons: a video on the timeline. */
const placeVideo: LessonStep = {
  id: "place",
  text: "Імпортуй відео і перетягни його на **шкалу часу**.",
  hint: "Кнопка **Імпорт** ліворуч угорі. Потім перетягни файл на доріжку V1 Main.",
  target: { kind: "label", label: "Import" },
  check: { kind: "videoClipCount", min: 1, max: 99 },
};

/** The last step of most lessons: watch the result. */
const playResult: LessonStep = {
  id: "play",
  text: "Натисни **Відтворити** і подивися, що вийшло.",
  hint: "Кругла кнопка під переглядом або клавіша Пробіл.",
  target: { kind: "label", label: "Play" },
  check: { kind: "playing" },
};

export const lessons: readonly Lesson[] = [
  {
    id: "lesson1",
    title: "Знайомство з редактором",
    summary: "Імпорт відео, шкала часу й перегляд.",
    steps: [
      {
        id: "import",
        text: "Натисни **Імпорт** і вибери відео на своєму пристрої.",
        hint: "Кнопка **Імпорт** ліворуч угорі, над списком файлів. Можна також перетягнути файл у вікно.",
        target: { kind: "label", label: "Import" },
        check: { kind: "mediaCount", min: 1 },
      },
      {
        id: "place",
        text: "Перетягни кліп зі списку файлів на **шкалу часу** внизу.",
        hint: "Затисни мишею значок відео ліворуч і відпусти на доріжці V1 Main.",
        target: { kind: "none" },
        check: { kind: "videoClipCount", min: 1, max: 99 },
      },
      {
        id: "play",
        text: "Натисни **Відтворити**, щоб переглянути ролик.",
        hint: "Кругла кнопка під переглядом або клавіша Пробіл.",
        target: { kind: "label", label: "Play" },
        check: { kind: "playing" },
      },
    ],
  },
  {
    id: "lesson2",
    title: "Розрізаємо і прибираємо зайве",
    summary: "Розрізай кліп ножем і видали зайву частину.",
    steps: [
      {
        id: "place",
        text: "Імпортуй відео і перетягни його на **шкалу часу**.",
        hint: "Так само, як в уроці «Знайомство з редактором».",
        target: { kind: "label", label: "Import" },
        check: { kind: "videoClipCount", min: 1, max: 1 },
      },
      {
        id: "split",
        text: "Постав курсор посередині кліпу і розріж його інструментом **Ніж**.",
        hint: "Вибери **Ніж** (клавіша B) і клацни по кліпу. Або виділи кліп і натисни S.",
        target: { kind: "label", label: "Blade tool (B)" },
        check: { kind: "videoClipCount", min: 2, max: 99 },
      },
      {
        id: "delete",
        text: "Виділи зайву частину і видали її, щоб лишився один коротший кліп.",
        hint: "Інструмент **Вибір** (V), клацни по частині і натисни Delete.",
        target: { kind: "label", label: "Selection tool (V)" },
        check: { kind: "singleClipTrimmed", seconds: TRIM_SECONDS },
      },
    ],
  },
  {
    id: "lesson3",
    title: "Плавні переходи",
    summary: "Два кліпи поспіль і плавний перехід між ними.",
    steps: [
      {
        id: "two-clips",
        text: "Імпортуй два відео і постав їх **одне за одним** на доріжку V1 Main.",
        hint: "Перетягни друге відео на ту саму доріжку, одразу після першого кліпу. Можна також розрізати один кліп **Ножем** (B).",
        target: { kind: "label", label: "Import" },
        check: { kind: "clipsOnOneTrack", min: 2 },
      },
      {
        id: "transition",
        text: "Відкрий **Переходи**, виділи перший кліп і двічі клацни **Плавне перетікання**.",
        hint: "Перехід ляже на стик між виділеним кліпом і наступним. Можна також перетягнути перехід на стик.",
        target: { kind: "label", label: "Transitions" },
        check: { kind: "transitionOnCut" },
      },
      playResult,
    ],
  },
  {
    id: "lesson4",
    title: "Титри",
    summary: "Напис українською поверх відео.",
    steps: [
      placeVideo,
      {
        id: "add-title",
        text: "Відкрий **Текст і субтитри** і натисни **Додати простий текст**.",
        hint: "Напис з’явиться там, де стоїть курсор шкали часу, і триватиме 5 секунд.",
        target: { kind: "label", label: "Text & captions" },
        check: { kind: "textClipCount", min: 1 },
      },
      {
        id: "write-title",
        text: "Напиши назву свого ролика українською в полі **Текст напису** праворуч.",
        hint: "Виділи напис на шкалі часу. Поле з текстом New Title вгорі праворуч: зітри його і напиши своє.",
        target: { kind: "label", label: "Text content" },
        check: { kind: "textInUkrainian" },
      },
      playResult,
    ],
  },
  {
    id: "lesson5",
    title: "Музика і гучність",
    summary: "Фонова музика, тихіша за відео.",
    steps: [
      placeVideo,
      {
        id: "add-music",
        text: "Імпортуй музику (файл MP3 або WAV) і перетягни її на аудіодоріжку під відео.",
        hint: "Аудіодоріжки зелені, вони внизу шкали часу. Музику можна також знайти в панелі **Аудіо**.",
        target: { kind: "label", label: "Import" },
        check: { kind: "audioClipCount", min: 1 },
      },
      {
        id: "quieter",
        text: "Виділи кліп з музикою і зроби її тихішою: потягни повзунок **Гучність** ліворуч.",
        hint: "Повзунок на вкладці **Аудіо** праворуч. Тихіше на 3 дБ або більше, щоб музика не заглушала голос.",
        target: { kind: "label", label: "Volume" },
        check: { kind: "audioVolumeAtMost", max: QUIET_MUSIC_VOLUME },
      },
      playResult,
    ],
  },
  {
    id: "lesson6",
    title: "Швидко і повільно",
    summary: "Пришвидшене й уповільнене відео.",
    steps: [
      placeVideo,
      {
        id: "speed",
        text: "Виділи кліп, відкрий вкладку **Швидкість** і вибери 2× або 0.5×.",
        hint: "Вкладка **Швидкість** праворуч, над налаштуваннями кліпу. 2× пришвидшує, 0.5× сповільнює.",
        target: { kind: "label", label: "Speed" },
        check: { kind: "speedChanged", delta: SPEED_DELTA },
      },
      playResult,
    ],
  },
  {
    id: "lesson7",
    title: "Фільтри",
    summary: "Чорно-білий фільтр та інші ефекти.",
    steps: [
      placeVideo,
      {
        id: "effect",
        text: "Відкрий **Ефекти**, виділи кліп і двічі клацни **Чорно-біле** або інший фільтр.",
        hint: "Фільтр можна також перетягнути просто на кліп на шкалі часу.",
        target: { kind: "label", label: "Effects" },
        check: { kind: "clipEffectCount", min: 1 },
      },
      playResult,
    ],
  },
  {
    id: "lesson8",
    title: "Готовий ролик",
    summary: "Збережи змонтований ролик у файл MP4.",
    steps: [
      placeVideo,
      {
        id: "export",
        text: "Натисни **Експорт**, а у вікні натисни **Експортувати відео**, щоб зберегти ролик у файл MP4.",
        hint: "Кнопка **Експорт** праворуч угорі. Збереження займе трохи часу, не закривай вкладку.",
        target: { kind: "label", label: "Export" },
        check: { kind: "exported" },
      },
    ],
  },
];

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

/** The lesson after this one in the list, or none after the last lesson. */
export function nextLesson(id: string): Lesson | undefined {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  return index < 0 ? undefined : lessons[index + 1];
}
