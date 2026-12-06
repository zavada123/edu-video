import type { Lesson } from "./types";

/** Minimum cut, in seconds, that counts as a trim in lesson 2. */
const TRIM_SECONDS = 1;

export const lessons: readonly Lesson[] = [
  {
    id: "lesson1",
    title: "Знайомство з редактором",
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
];

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
